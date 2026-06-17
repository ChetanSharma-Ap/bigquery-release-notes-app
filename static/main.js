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

    let allReleases = [];
    let selectedRelease = null;

    // Fetch releases on load
    fetchReleases();

    // Refresh button listener
    refreshBtn.addEventListener('click', fetchReleases);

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

    // Main fetch function
    async function fetchReleases() {
        // Start spinner animation
        refreshSpinner.classList.add('spinning');
        refreshBtn.disabled = true;
        
        // Show shimmer cards if loading first time or refreshing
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

            // HTML parser to strip tags for the card body snippet
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = release.content;
            const textContent = tempDiv.textContent || tempDiv.innerText || '';

            card.innerHTML = `
                <div class="card-meta">
                    <span class="card-date"><i class="fa-regular fa-calendar"></i> ${release.date}</span>
                    <span class="card-type">BigQuery</span>
                </div>
                <h3 class="card-title">${release.title}</h3>
                <div class="card-body">${textContent}</div>
            `;

            card.addEventListener('click', () => selectCard(index, card));
            feedContainer.appendChild(card);
        });
    }

    function selectCard(index, cardElement) {
        // Clear previous selections
        document.querySelectorAll('.release-card').forEach(el => el.classList.remove('selected'));
        
        // Mark selected
        cardElement.classList.add('selected');
        selectedRelease = allReleases[index];

        // Update preview
        selectedPreview.innerHTML = `
            <div style="font-weight: 700; margin-bottom: 0.5rem; color: var(--accent-blue);">
                ${selectedRelease.date} - ${selectedRelease.title}
            </div>
            <div>${selectedRelease.content}</div>
        `;

        // Generate draft Tweet
        // Title + link (standardize text and fit to 280 chars)
        const dateStr = selectedRelease.date;
        const title = selectedRelease.title;
        const link = selectedRelease.link || 'https://cloud.google.com/bigquery';
        
        // Strip html for draft snippet
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = selectedRelease.content;
        let plainText = tempDiv.textContent || tempDiv.innerText || '';
        plainText = plainText.replace(/\s+/g, ' ').trim();
        
        // Format: [BigQuery Update] Title: Preview... Link #BigQuery
        const prefix = `BigQuery Update (${dateStr}): ${title} - `;
        const suffix = `\n\nRead more: ${link} #BigQuery #GCP`;
        
        const maxSnippetLen = 280 - prefix.length - suffix.length - 5; // buffer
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

        // Visual alerts
        charCounter.classList.remove('warning', 'danger');
        if (remaining <= 20 && remaining > 0) {
            charCounter.classList.add('warning');
        } else if (remaining <= 0) {
            charCounter.classList.add('danger');
        }

        // Disable tweet btn if empty or too long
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

    // Highlighting / Selection Tweet action
    document.addEventListener('selectionchange', () => {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();

        if (selectedText.length > 0) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            // Set positioning and display button near highlighting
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
            // Populate tweet composer
            const hashtag = " #BigQuery #GCP";
            const maxLen = 280 - hashtag.length - 15; // buffer
            let tweetText = selectedText;
            if (tweetText.length > maxLen) {
                tweetText = tweetText.substring(0, maxLen) + '...';
            }
            
            tweetTextarea.value = `"${tweetText}"${hashtag}`;
            updateCharCount();
            
            // Focus on textarea
            tweetTextarea.focus();
            
            // Scroll composer into view if mobile/small screen
            composerPanel.scrollIntoView({ behavior: 'smooth' });
        }
        floatingTweetBtn.style.display = 'none';
    });
});
