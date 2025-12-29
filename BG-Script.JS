// --- Global variables ---
let audioPopup;
let audioPlayer;
let ttsPopup;
let ttsTextElement;
let errorPopup; 

// --- Audio Pop-up Logic ---

function playAudio(audioSrc) {
    if (!audioPlayer || !audioPopup) return;

    // Reset the player to avoid lingering errors from previous attempts
    // We use setAttribute here to ensure the error listener has something to check against
    audioPlayer.setAttribute('src', audioSrc);
    
    // Attempt to play
    const playPromise = audioPlayer.play();

    if (playPromise !== undefined) {
        playPromise.then(_ => {
            // Playback started successfully
            audioPopup.style.display = 'block';
        })
        .catch(error => {
            // Auto-play was prevented or other immediate error
            console.warn("Playback prevented or failed:", error);
        });
    }
}

function closeAudioPopup() {
    if (!audioPlayer || !audioPopup) return;
    
    audioPlayer.pause();
    
    // FIX: Instead of setting src = '' (which triggers an error), 
    // we remove the attribute entirely.
    audioPlayer.removeAttribute('src'); 
    
    audioPopup.style.display = 'none';
}

// --- Error Pop-up Logic ---
function closeErrorPopup() {
    if (errorPopup) {
        errorPopup.style.display = 'none';
    }
}

// --- Text-to-Speech Pop-up Logic ---
function readText(elementId) {
    if ('speechSynthesis' in window) {
        if (!ttsPopup || !ttsTextElement) return;

        const commentaryElement = document.getElementById(elementId);
        if (!commentaryElement) return;

        const commentaryText = commentaryElement.innerText;
        const utterance = new SpeechSynthesisUtterance(commentaryText);
        
        // Set language to Telugu
        utterance.lang = 'te-IN'; 

        window.speechSynthesis.cancel(); // Stop any previous speech
        window.speechSynthesis.speak(utterance);

        ttsTextElement.innerText = commentaryText;
        ttsPopup.style.display = 'block';

        utterance.onend = function() {
            console.log('Finished reading.');
        };

    } else {
        alert('Sorry, your browser does not support text-to-speech.');
    }
}

function closeTtsPopup() {
    window.speechSynthesis.cancel();
    if (ttsPopup) {
        ttsPopup.style.display = 'none';
    }
}

// --- DOM Ready ---
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Assign elements to global variables
    audioPopup = document.getElementById('audioPopup');
    audioPlayer = document.getElementById('audioPlayer');
    ttsPopup = document.getElementById('ttsPopup');
    ttsTextElement = document.getElementById('ttsText');
    errorPopup = document.getElementById('errorPopup'); 
    
    // 2. Set Completion Time
    const completionTimeEl = document.getElementById('completionTime');
    if (completionTimeEl) {
        completionTimeEl.innerText = 'Page generated on: ' + new Date().toLocaleString();
    }

    // 3. Add Error Listener to Audio Player
    if (audioPlayer) {
        audioPlayer.addEventListener('error', function(e) {
            
            // FIX: Guard Clause
            // We get the literal 'src' attribute. 
            // If it is null (removed) or empty, this is an intentional reset (from close button),
            // so we RETURN immediately and do not show the error popup.
            const srcAttr = audioPlayer.getAttribute('src');
            if (!srcAttr || srcAttr === "") {
                return;
            }

            console.error("Error loading audio file:", audioPlayer.src);
            
            // Close the normal audio popup if it opened
            if (audioPopup) audioPopup.style.display = 'none';
            
            // Open the custom Error Popup
            if (errorPopup) {
                errorPopup.style.display = 'block';
            } else {
                // Fallback if HTML is missing the div
                alert("Audio file not found");
            }
        }, true);
    }
});