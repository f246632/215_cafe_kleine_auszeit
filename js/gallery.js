// ===================================
// Gallery Modal Functionality
// ===================================

'use strict';

// Modal elements
const modal = document.getElementById('galleryModal');
const modalImg = document.getElementById('modalImage');
const modalCaption = document.getElementById('modalCaption');
const modalClose = document.querySelector('.modal-close');
const modalPrev = document.querySelector('.modal-prev');
const modalNext = document.querySelector('.modal-next');
const galleryItems = document.querySelectorAll('.gallery-item');

let currentImageIndex = 0;
const images = [];

// Initialize gallery
function initGallery() {
    // Collect all gallery images
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        if (img) {
            images.push({
                src: img.src,
                alt: img.alt || `Gallery image ${index + 1}`
            });

            // Add click event to open modal
            item.addEventListener('click', () => {
                openModal(index);
            });

            // Add keyboard support for gallery items
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            item.setAttribute('aria-label', `View image: ${img.alt || `Gallery image ${index + 1}`}`);

            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModal(index);
                }
            });
        }
    });
}

// Open modal with specific image
function openModal(index) {
    currentImageIndex = index;
    displayImage(currentImageIndex);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Focus on modal for keyboard navigation
    modal.focus();

    // Add escape key listener
    document.addEventListener('keydown', handleKeyDown);
}

// Close modal
function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleKeyDown);

    // Return focus to the gallery item that was clicked
    if (galleryItems[currentImageIndex]) {
        galleryItems[currentImageIndex].focus();
    }
}

// Display image in modal
function displayImage(index) {
    if (index < 0 || index >= images.length) return;

    const image = images[index];
    modalImg.src = image.src;
    modalImg.alt = image.alt;
    modalCaption.textContent = image.alt;

    // Preload adjacent images for better performance
    preloadAdjacentImages(index);

    // Update ARIA attributes
    modal.setAttribute('aria-label', `Image ${index + 1} of ${images.length}: ${image.alt}`);
}

// Preload adjacent images
function preloadAdjacentImages(index) {
    const preloadIndices = [index - 1, index + 1];

    preloadIndices.forEach(i => {
        if (i >= 0 && i < images.length) {
            const img = new Image();
            img.src = images[i].src;
        }
    });
}

// Show next image
function showNextImage() {
    currentImageIndex = (currentImageIndex + 1) % images.length;
    displayImage(currentImageIndex);
}

// Show previous image
function showPreviousImage() {
    currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
    displayImage(currentImageIndex);
}

// Handle keyboard navigation
function handleKeyDown(e) {
    if (!modal.classList.contains('active')) return;

    switch (e.key) {
        case 'Escape':
            closeModal();
            break;
        case 'ArrowLeft':
            showPreviousImage();
            break;
        case 'ArrowRight':
            showNextImage();
            break;
        case 'Home':
            currentImageIndex = 0;
            displayImage(currentImageIndex);
            break;
        case 'End':
            currentImageIndex = images.length - 1;
            displayImage(currentImageIndex);
            break;
    }
}

// Event listeners
if (modalClose) {
    modalClose.addEventListener('click', closeModal);
}

if (modalPrev) {
    modalPrev.addEventListener('click', showPreviousImage);
}

if (modalNext) {
    modalNext.addEventListener('click', showNextImage);
}

// Close modal when clicking outside the image
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Touch/swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;

if (modal) {
    modal.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modal.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
}

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe left - show next image
            showNextImage();
        } else {
            // Swipe right - show previous image
            showPreviousImage();
        }
    }
}

// Prevent image dragging
if (modalImg) {
    modalImg.addEventListener('dragstart', (e) => {
        e.preventDefault();
    });
}

// Add zoom functionality for desktop
let isZoomed = false;
if (modalImg) {
    modalImg.addEventListener('click', (e) => {
        e.stopPropagation();

        if (window.innerWidth > 768) {
            isZoomed = !isZoomed;

            if (isZoomed) {
                modalImg.style.cursor = 'zoom-out';
                modalImg.style.maxWidth = '100%';
                modalImg.style.maxHeight = 'none';
                modalImg.style.transform = 'scale(1.5)';
            } else {
                modalImg.style.cursor = 'zoom-in';
                modalImg.style.maxWidth = '90%';
                modalImg.style.maxHeight = '85vh';
                modalImg.style.transform = 'scale(1)';
            }
        }
    });

    // Reset zoom when changing images
    const originalDisplayImage = displayImage;
    displayImage = function(index) {
        isZoomed = false;
        if (modalImg) {
            modalImg.style.cursor = 'zoom-in';
            modalImg.style.maxWidth = '90%';
            modalImg.style.maxHeight = '85vh';
            modalImg.style.transform = 'scale(1)';
        }
        originalDisplayImage(index);
    };
}

// Gallery animation on scroll
function animateGalleryItems() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    galleryItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(item);
    });
}

// Lazy load gallery images
function lazyLoadGalleryImages() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.getAttribute('data-src');

                    if (src) {
                        img.src = src;
                        img.removeAttribute('data-src');
                        img.classList.add('loaded');
                    }

                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px'
        });

        galleryItems.forEach(item => {
            const img = item.querySelector('img');
            if (img && img.hasAttribute('data-src')) {
                imageObserver.observe(img);
            }
        });
    }
}

// Initialize gallery on page load
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    animateGalleryItems();
    lazyLoadGalleryImages();
    console.log('Gallery initialized with', images.length, 'images');
});

// Export functions for potential external use
window.galleryAPI = {
    openModal,
    closeModal,
    showNextImage,
    showPreviousImage
};

// Performance monitoring
if (window.performance && window.performance.mark) {
    window.performance.mark('gallery-init-complete');
}

console.log('Gallery.js loaded successfully! 🖼️');
