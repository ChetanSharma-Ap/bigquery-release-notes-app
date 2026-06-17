document.addEventListener('DOMContentLoaded', () => {
    const feedContainer = document.getElementById('feed-container');
    const updateCount = document.getElementById('update-count');
    const refreshBtn = document.getElementById('refresh-btn');
    const refreshSpinner = document.getElementById('refresh-spinner');
    
    const composerPanel = document.getElementById('composer-panel');
    const selectedPreview = document.getElementById('selected-preview');
    const tweetTextarea = document.getElementById('tweet-textarea');
    const charCounter = document.getElementById('char-counter');
    const tweetBtn = document.getElementById('tweet-btn');
    const floatingTweetBtn = document.getElementById('floating-tweet-btn');
    const toggleButton = document.getElementById('theme-toggle');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const toastNotification = document.getElementById('toast-notification');
    const toastMessage = document.getElementById('toast-message');

    let allReleases = [];
    let selectedRelease = null;

    // Fetch releases on load
    fetchReleases();

    // Refresh button listener
    refreshBtn.addEventListener('click', fetchReleases);
    
    // Export CSV button listener
    exportCsvBtn.addEventListener('click', exportToCSV);

    // Character counter listener
    tweetTextarea.addEventListener('input', updateCharCount);

    // Send tweet listener
    tweetBtn.addEventListener('click', () => {
        const text = tweetTextarea.value.trim();
        if (text) {
            const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
            window.open(twitterUrl, '_blank');
        }
    });

    // थीम टॉगल फंक्शनलिटी (DOMContentLoaded के अंदर)
    if (toggleButton) {
        toggleButton.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
        });
    }

    // Main fetch function
    async function fetchReleases() {
        refreshSpinner.classList.add('spinning');
        refreshBtn.disabled = true;
        
        feedContainer.innerHTML = `
            <div class="shimmer-card"></div>
            <div class="shimmer-card"></div>
            <div class="shimmer-card"></div>
        `;

        try {
            const response = await fetch('/api/releases');
            const data = await response.json();
            
            if (data.success) {
                allReleases = data.releases;
                renderReleases(allReleases);
            } else {
                showError(data.error || 'Failed to load releases.');
            }
        } catch (err) {
            showError('Network error occurred. Please try again.');
        } finally {
            refreshSpinner.classList.remove('spinning');
            refreshBtn.disabled = false;
        }
    }

    function renderReleases(releases) {
        if (releases.length === 0) {
            feedContainer.innerHTML = '<div class="placeholder-text">No updates found.</div>';
            updateCount.textContent = '0 Updates';
            return;
        }

        updateCount.textContent = `${releases.length} Updates`;
        feedContainer.innerHTML = '';

        releases.forEach((release, index) => {
            const card = document.createElement('div');
            card.className = 'release-card';
            card.dataset.index = index;

            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = release.content;
            const textContent = tempDiv.textContent || tempDiv.innerText || '';

            card.innerHTML = `
                <div class="card-header">
                    <div class="card-meta">
                        <span class="card-date"><i class="fa-regular fa-calendar"></i> ${release.date}</span>
                        <span class="card-type">BigQuery</span>
                    </div>
                    <button class="card-copy-btn" title="Copy to clipboard">
                        <i class="fa-solid fa-copy"></i>
                    </button>
                </div>
                <h3 class="card-title">${release.title}</h3>
                <div class="card-body">${textContent}</div>
            `;

            // Add copy button listener
            const copyBtn = card.querySelector('.card-copy-btn');
            copyBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent triggering card selection
                copyToClipboard(release);
            });

            card.addEventListener('click', () => selectCard(index, card));
            feedContainer.appendChild(card);
        });
    }

    function selectCard(index, cardElement) {
        document.querySelectorAll('.release-card').forEach(el => el.classList.remove('selected'));
        cardElement.classList.add('selected');
        selectedRelease = allReleases[index];

        selectedPreview.innerHTML = `
            <div style="font-weight: 700; margin-bottom: 0.5rem; color: var(--accent-blue);">
                ${selectedRelease.date} - ${selectedRelease.title}
            </div>
            <div>${selectedRelease.content}</div>
        `;

        const dateStr = selectedRelease.date;
        const title = selectedRelease.title;
        const link = selectedRelease.link || 'https://cloud.google.com/bigquery';
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = selectedRelease.content;
        let plainText = tempDiv.textContent || tempDiv.innerText || '';
        plainText = plainText.replace(/\s+/g, ' ').trim();
        
        const prefix = `BigQuery Update (${dateStr}): ${title} - `;
        const suffix = `\n\nRead more: ${link} #BigQuery #GCP`;
        
        const maxSnippetLen = 280 - prefix.length - suffix.length - 5;
        let snippet = plainText;
        if (snippet.length > maxSnippetLen) {
            snippet = snippet.substring(0, maxSnippetLen) + '...';
        }
        
        tweetTextarea.value = `${prefix}${snippet}${suffix}`;
        updateCharCount();
    }

    function updateCharCount() {
        const currentLength = tweetTextarea.value.length;
        const remaining = 280 - currentLength;
        charCounter.textContent = remaining;

        charCounter.classList.remove('warning', 'danger');
        if (remaining <= 20 && remaining > 0) {
            charCounter.classList.add('warning');
        } else if (remaining <= 0) {
            charCounter.classList.add('danger');
        }

        tweetBtn.disabled = (currentLength === 0 || remaining < 0);
    }

    function showError(message) {
        feedContainer.innerHTML = `
            <div class="placeholder-text" style="color: #ef4444;">
                <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>${message}</p>
            </div>
        `;
    }

    document.addEventListener('selectionchange', () => {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();

        if (selectedText.length > 0) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            floatingTweetBtn.style.display = 'flex';
            floatingTweetBtn.style.top = `${window.scrollY + rect.top - 40}px`;
            floatingTweetBtn.style.left = `${window.scrollX + rect.left + (rect.width / 2) - 60}px`;
        } else {
            floatingTweetBtn.style.display = 'none';
        }
    });

    floatingTweetBtn.addEventListener('click', () => {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();
        
        if (selectedText) {
            const hashtag = " #BigQuery #GCP";
            const maxLen = 280 - hashtag.length - 15;
            let tweetText = selectedText;
            if (tweetText.length > maxLen) {
                tweetText = tweetText.substring(0, maxLen) + '...';
            }
            
            tweetTextarea.value = `"${tweetText}"${hashtag}`;
            updateCharCount();
            tweetTextarea.focus();
            composerPanel.scrollIntoView({ behavior: 'smooth' });
        }
        floatingTweetBtn.style.display = 'none';
    });

    // Copy to Clipboard Function
    function copyToClipboard(release) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = release.content;
        const plainText = tempDiv.textContent || tempDiv.innerText || '';
        
        const textToCopy = `${release.title}\n${release.date}\n\n${plainText}\n\nLink: ${release.link}`;
        
        navigator.clipboard.writeText(textToCopy).then(() => {
            showToast('Copied to clipboard!');
        }).catch(() => {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = textToCopy;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showToast('Copied to clipboard!');
        });
    }

    // Toast Notification Function
    function showToast(message) {
        toastMessage.textContent = message;
        toastNotification.style.display = 'flex';
        
        setTimeout(() => {
            toastNotification.style.display = 'none';
        }, 3000);
    }

    // Export to CSV Function
    function exportToCSV() {
        if (allReleases.length === 0) {
            showToast('No releases to export!');
            return;
        }

        // CSV Headers
        const headers = ['Date', 'Title', 'Content', 'Link'];
        
        // Format data for CSV
        const csvData = allReleases.map(release => {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = release.content;
            const plainText = (tempDiv.textContent || tempDiv.innerText || '').replace(/"/g, '""'); // Escape quotes
            
            return [
                release.date,
                release.title.replace(/"/g, '""'),
                plainText.replace(/\n/g, ' ').substring(0, 200), // Truncate content for CSV
                release.link
            ];
        });

        // Create CSV string
        let csvContent = headers.join(',') + '\n';
        csvData.forEach(row => {
            csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
        });

        // Create blob and download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        const timestamp = new Date().toISOString().split('T')[0];
        link.setAttribute('href', url);
        link.setAttribute('download', `bigquery-releases-${timestamp}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showToast(`Exported ${allReleases.length} releases to CSV!`);
    }
});