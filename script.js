// ===================================
// PHOTO GALLERY - CLEAN VERSION
// ===================================

// -----------------------------------
// SAMPLE DATA
// -----------------------------------


let currentFilter = 'all';
let currentLightboxIndex = 0;
let filteredImages = [];
let allImages = [];


// -----------------------------------
// HELPERS
// -----------------------------------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// -----------------------------------
// DATA
// -----------------------------------
function getAllGalleryData() {
    return loadCloudinaryImages();
}


// -----------------------------------
// RENDER
// -----------------------------------
function renderGallery() {
    const grid = $('#galleryGrid');
    if (!grid) return;

    grid.innerHTML = '';
    filteredImages.forEach((photo, index) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.innerHTML = `
            <img src="${photo.thumb}" data-full="${photo.full}" alt="${photo.title}" class="gallery-image blur-load" loading="lazy">

            <div class="gallery-overlay">
                <h3>${photo.title}</h3>
                <p>${photo.category}</p>
            </div>
        `;
        item.addEventListener('click', () => openLightbox(index));
        grid.appendChild(item);
    });

    observeImages();
}

// -----------------------------------
// FILTERING
// -----------------------------------
function filterGallery() {

    filteredImages = currentFilter === 'all'
        ? allImages
        : allImages.filter(p => p.category === currentFilter);

    renderGallery();
}




// -----------------------------------
// LIGHTBOX
// -----------------------------------
function openLightbox(index) {

    if (!filteredImages.length) return;

    currentLightboxIndex = index;
    const image = filteredImages[index];
    $('#lightboxImage').src = image.full;

    $('#lightboxTitle').textContent = image.title;
    $('#lightboxCaption').textContent = image.caption;
    $('#lightbox').classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeLightbox() {
    $('#lightbox').classList.remove('active');
    document.body.style.overflow = 'auto';
}
function nextLightboxImage() {
    currentLightboxIndex = (currentLightboxIndex + 1) % filteredImages.length;
    openLightbox(currentLightboxIndex);
}
function prevLightboxImage() {
    currentLightboxIndex = (currentLightboxIndex - 1 + filteredImages.length) % filteredImages.length;
    openLightbox(currentLightboxIndex);
}

// -----------------------------------
// ADMIN UPLOAD
// -----------------------------------
const ADMIN_PASSWORD = 'admin';

function previewFiles() {
    const input = $('#fileInput');
    const preview = $('#previewContainer');
    preview.innerHTML = '';

    Array.from(input.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = e => {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'preview-item';
            preview.appendChild(img);
        };
        reader.readAsDataURL(file);
    });
}

function uploadImages() {
    const files = $('#fileInput').files;
    if (!files.length) return alert('Select images first');

    showLoadingSpinner();
    let uploaded = [];

    Array.from(files).forEach((file, i) => {
        const reader = new FileReader();
        reader.onload = e => {
            uploaded.push({
                id: Date.now() + i,
                title: file.name.split('.')[0],
                category: 'travel',
                caption: 'Uploaded photo',
                image: e.target.result
            });

            if (uploaded.length === files.length) {
                const existing = JSON.parse(localStorage.getItem('galleryPhotos') || '[]');
                localStorage.setItem('galleryPhotos', JSON.stringify([...existing, ...uploaded]));
                hideLoadingSpinner();
                $('#uploadModal').classList.remove('active');
                filterGallery();
            }
        };
        reader.readAsDataURL(file);
    });
}

// -----------------------------------
// LAZY LOADING
// -----------------------------------
const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.style.opacity = 1;
            observer.unobserve(e.target);
        }
    });
}, { threshold: 0.1 });

function observeImages() {
    $$('.gallery-image').forEach(img => {

        img.onload = () => {
            img.classList.add('loaded');
        };

        img.style.opacity = 0;
        img.style.transition = 'opacity .4s';

        observer.observe(img);
    });
}


// -----------------------------------
// UI HELPERS
// -----------------------------------
function showLoadingSpinner() { $('#loadingSpinner')?.classList.add('active'); }
function hideLoadingSpinner() { $('#loadingSpinner')?.classList.remove('active'); }

// -----------------------------------
// INIT
// -----------------------------------
document.addEventListener('DOMContentLoaded', () => {

    // LOAD CLOUDINARY IMAGES
    loadCloudinaryImages().then(data => {
        console.log("Loaded images:", data);
        allImages = data;
        filteredImages = data;
        renderGallery();
    });

    // FILTER BUTTONS
    $$('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            filterGallery();
        });
    });

    // LIGHTBOX EVENTS
    $('.lightbox-close')?.addEventListener('click', closeLightbox);
    $('.lightbox-next')?.addEventListener('click', nextLightboxImage);
    $('.lightbox-prev')?.addEventListener('click', prevLightboxImage);
    $('#lightbox')?.addEventListener('click', e => {
        if (e.target.id === 'lightbox') closeLightbox();
    });

    document.addEventListener('keydown', e => {
        if (!$('#lightbox').classList.contains('active')) return;
        if (e.key === 'ArrowRight') nextLightboxImage();
        if (e.key === 'ArrowLeft') prevLightboxImage();
        if (e.key === 'Escape') closeLightbox();
    });

    // ADMIN PANEL
    $('#adminBtn')?.addEventListener('click', () => $('#adminModal').classList.add('active'));
    $('#submitPassword')?.addEventListener('click', () => {
        if ($('#passwordInput').value === ADMIN_PASSWORD) {
            $('#adminModal').classList.remove('active');
            $('#uploadModal').classList.add('active');
        } else alert('Wrong password');
    });

    $('#fileInput')?.addEventListener('change', previewFiles);
    $('#uploadSubmit')?.addEventListener('click', uploadImages);

    $$('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.modal').forEach(m => m.classList.remove('active'));
        });
    });

    // BACK TO TOP
    $('#backToTopBtn')?.addEventListener('click', () =>
        window.scrollTo({ top: 0, behavior: 'smooth' })
    );

    // SCROLL EFFECTS
    window.addEventListener('scroll', () => {
        const percent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
        $('.scroll-progress')?.style.setProperty('width', percent + '%');

        if (window.scrollY > 300) $('#backToTopBtn')?.classList.add('show');
        else $('#backToTopBtn')?.classList.remove('show');
    });

    console.log('Gallery ready ✅');
});

async function loadCloudinaryImages() {

    const cloudName = "daj5kugwo";
    const url = `https://res.cloudinary.com/${cloudName}/image/list/gallery.json`;

    try {
        const res = await fetch(url);

        if (!res.ok) {
            console.error("Cloudinary list not accessible", res.status);
            return [];
        }

        const data = await res.json();

        if (!data.resources) {
            console.error("No resources found");
            return [];
        }

        return data.resources.map((img, i) => ({
            id: i,
            title: img.public_id.split('/').pop(),
            category: "travel",
            caption: "",

            // ⚡ fast small thumbnail for grid
            thumb: `https://res.cloudinary.com/${cloudName}/image/upload/w_500,q_auto,f_auto/${img.public_id}.${img.format}`,

            // 🖼 full HD image for lightbox
            full: `https://res.cloudinary.com/${cloudName}/image/upload/w_1600,q_auto,f_auto/${img.public_id}.${img.format}`
        }));


    } catch (e) {
        console.error("Cloudinary list failed", e);
        return [];
    }
}


