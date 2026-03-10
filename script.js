document.addEventListener('DOMContentLoaded', () => {
    /* --- Navbar Scroll Effect --- */
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    /* --- Mobile Menu Toggle --- */
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    mobileBtn.addEventListener('click', () => {
        mobileBtn.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when clicking a link
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            mobileBtn.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    /* --- Update Active Nav Link on Scroll --- */
    const sections = document.querySelectorAll('section');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').includes(current)) {
                item.classList.add('active');
            }
        });
    });

    /* --- Scroll Reveal Animations --- */
    const revealElements = document.querySelectorAll('.fade-up, .slide-left, .slide-right');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                // Optional: unobserve to animate only once
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    /* --- Set Min Date for Reservation to Today --- */
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }

    /* --- Reservation Form & Validation --- */
    const resForm = document.getElementById('reservationForm');
    const paymentModal = document.getElementById('paymentModal');
    const closeModal = document.getElementById('closeModal');
    let reservationData = {};

    function clearErrors(form) {
        const errorGroups = form.querySelectorAll('.form-group.error');
        errorGroups.forEach(group => group.classList.remove('error'));
    }

    function showError(input) {
        input.closest('.form-group').classList.add('error');
    }

    function validateReservation() {
        let isValid = true;
        clearErrors(resForm);

        // Name
        const name = document.getElementById('name');
        if (!name.value.trim()) {
            showError(name);
            isValid = false;
        }

        // Email
        const email = document.getElementById('email');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim() || !emailRegex.test(email.value)) {
            showError(email);
            isValid = false;
        }

        // Phone
        const phone = document.getElementById('phone');
        if (!phone.value.trim() || phone.value.length < 8) {
            showError(phone);
            isValid = false;
        }

        // Date
        const date = document.getElementById('date');
        if (!date.value) {
            showError(date);
            isValid = false;
        } else {
            const selectedDate = new Date(date.value);
            const today = new Date();
            today.setHours(0,0,0,0);
            if (selectedDate < today) {
                showError(date);
                isValid = false;
            }
        }

        // Time
        const time = document.getElementById('time');
        if (!time.value) {
            showError(time);
            isValid = false;
        }

        return isValid;
    }

    if (resForm) {
        resForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validateReservation()) {
                // Save data for success message
                reservationData = {
                    date: document.getElementById('date').value,
                    time: document.getElementById('time').options[document.getElementById('time').selectedIndex].text,
                    guests: document.getElementById('guests').value,
                    name: document.getElementById('name').value
                };
                // Open payment modal
                paymentModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // Prevent scrolling
            }
        });
    }

    // Format Card Number (space every 4 digits)
    const cardInput = document.getElementById('cardNumber');
    if(cardInput){
        cardInput.addEventListener('input', function (e) {
            let value = e.target.value.replace(/\D/g, '');
            let formattedValue = '';
            for (let i = 0; i < value.length; i++) {
                if (i > 0 && i % 4 === 0) {
                    formattedValue += ' ';
                }
                formattedValue += value[i];
            }
            e.target.value = formattedValue;
        });
    }

    // Format Expiry (MM/YY)
    const expiryInput = document.getElementById('expiry');
    if(expiryInput){
        expiryInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
    }

    /* --- Payment Form Submission Simulated --- */
    const paymentForm = document.getElementById('paymentForm');
    const payBtn = document.getElementById('payBtn');
    const successModal = document.getElementById('successModal');
    const closeSuccessBtn = document.getElementById('closeSuccessBtn');
    const successDetails = document.getElementById('successDetails');

    closeModal.addEventListener('click', () => {
        paymentModal.classList.remove('active');
        document.body.style.overflow = '';
    });

    if (paymentForm) {
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Simple validation
            let isValid = true;
            const inputs = paymentForm.querySelectorAll('input[required]');
            inputs.forEach(input => {
                if(!input.value.trim()) {
                    input.style.borderColor = 'var(--clr-error)';
                    isValid = false;
                } else {
                    input.style.borderColor = 'rgba(255,255,255,0.1)';
                }
            });

            if (!isValid) return;

            // Simulate processing
            const btnText = payBtn.querySelector('.btn-text');
            const loader = payBtn.querySelector('.loader');
            
            payBtn.disabled = true;
            btnText.textContent = 'Processing...';
            loader.classList.remove('hidden');

            setTimeout(() => {
                // Success
                paymentModal.classList.remove('active');
                
                // Format date nicely
                const d = new Date(reservationData.date);
                const options = { month: 'long', day: 'numeric' };
                const formattedDate = d.toLocaleDateString('en-US', options);
                
                successDetails.innerHTML = `Hi ${reservationData.name}, we've reserved a table for ${reservationData.guests} on ${formattedDate} at ${reservationData.time}. Your $50 deposit has been processed.`;
                
                successModal.classList.add('active');
                
                // Reset Forms
                resForm.reset();
                paymentForm.reset();
                
                // Restore button state
                payBtn.disabled = false;
                btnText.textContent = 'Pay $50.00';
                loader.classList.add('hidden');
                
            }, 1500);
        });
    }

    closeSuccessBtn.addEventListener('click', () => {
        successModal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        window.scrollTo(0, 0);
    });

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === paymentModal) {
            paymentModal.classList.remove('active');
            document.body.style.overflow = '';
        }
        if (e.target === successModal) {
            successModal.classList.remove('active');
            document.body.style.overflow = '';
            window.scrollTo(0, 0);
        }
    });
});
