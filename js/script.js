
/* SHELLTER interactions: accessible navigation, gallery dialog and form validation. */
(() => {
    'use strict';

    const menuButton = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.primary-navigation');

    if (menuButton && navigation) {
        const mobileQuery = window.matchMedia('(max-width: 880px)');

        const closeMenu = ({ returnFocus = false } = {}) => {
            navigation.classList.remove('is-open');
            menuButton.setAttribute('aria-expanded', 'false');
            menuButton.setAttribute('aria-label', 'Open navigation');

            if (returnFocus) menuButton.focus();
        };

        menuButton.addEventListener('click', () => {
            const isOpen = menuButton.getAttribute('aria-expanded') === 'true';

            if (isOpen) {
                closeMenu();
            } else {
                navigation.classList.add('is-open');
                menuButton.setAttribute('aria-expanded', 'true');
                menuButton.setAttribute('aria-label', 'Close navigation');

                const firstLink = navigation.querySelector('a');

                if (mobileQuery.matches && firstLink) {
                    firstLink.focus();
                }
            }
        });

        navigation.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => closeMenu());
        });

        document.addEventListener('keydown', (event) => {
            if (
                event.key === 'Escape' &&
                menuButton.getAttribute('aria-expanded') === 'true'
            ) {
                closeMenu({ returnFocus: true });
            }
        });

        document.addEventListener('click', (event) => {
            if (
                menuButton.getAttribute('aria-expanded') === 'true' &&
                !navigation.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {
                closeMenu();
            }
        });

        const resetForViewport = () => {
            if (!mobileQuery.matches) closeMenu();
        };

        if (typeof mobileQuery.addEventListener === 'function') {
            mobileQuery.addEventListener('change', resetForViewport);
        } else {
            mobileQuery.addListener(resetForViewport);
        }
    }

    // Accessible image viewer using the native dialog element.
    const imageDialog = document.querySelector('.image-dialog');

    if (imageDialog) {
        const dialogImage = imageDialog.querySelector('.dialog-image');
        const dialogCaption = imageDialog.querySelector('.dialog-caption');
        const closeButton = imageDialog.querySelector('.dialog-close');

        let lastTrigger = null;

        document.querySelectorAll('.gallery-trigger').forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const image = trigger.querySelector('img');
                const fullImage = trigger.dataset.full;

                if (
                    !image ||
                    !fullImage ||
                    typeof imageDialog.showModal !== 'function'
                ) {
                    return;
                }

                lastTrigger = trigger;
                dialogImage.src = fullImage;
                dialogImage.alt = trigger.dataset.alt || image.alt;
                dialogCaption.textContent = image.alt;

                imageDialog.showModal();

                if (closeButton) closeButton.focus();
            });
        });

        imageDialog.addEventListener('click', (event) => {
            if (event.target === imageDialog) {
                imageDialog.close();
            }
        });

        imageDialog.addEventListener('close', () => {
            dialogImage.removeAttribute('src');

            if (lastTrigger) lastTrigger.focus();
        });
    }

    // The form intentionally validates locally only; this static project has no backend.
    const contactForm = document.querySelector('#contact-form');

    if (contactForm) {
        const fields = [
            {
                id: 'full-name',
                error: 'name-error',
                validate: (value) => value.trim().length >= 2,
                message: 'Please enter at least 2 characters.'
            },
            {
                id: 'email-address',
                error: 'email-error',
                validate: (value, input) =>
                    input.validity.valid && value.trim().length > 0,
                message: 'Enter a valid email address.'
            },
            {
                id: 'topic',
                error: 'topic-error',
                validate: (value) => value.trim().length > 0,
                message: 'Please choose a topic.'
            },
            {
                id: 'message',
                error: 'message-error',
                validate: (value) => value.trim().length >= 10,
                message: 'Please write at least 10 characters.'
            }
        ];

        const status = document.querySelector('#form-status');
        const messageInput = document.querySelector('#message');
        const messageCount = document.querySelector('#message-count');

        const validateField = (field) => {
            const input = document.getElementById(field.id);
            const error = document.getElementById(field.error);

            if (!input || !error) return true;

            const valid = field.validate(input.value, input);

            input.setAttribute('aria-invalid', String(!valid));
            error.textContent = valid ? '' : field.message;

            return valid;
        };

        fields.forEach((field) => {
            const input = document.getElementById(field.id);

            if (input) {
                input.addEventListener('blur', () => validateField(field));

                input.addEventListener('input', () => {
                    if (input.hasAttribute('aria-invalid')) {
                        validateField(field);
                    }

                    if (status) {
                        status.textContent = '';
                        status.classList.remove('is-error');
                    }
                });

                input.addEventListener('change', () => validateField(field));
            }
        });

        if (messageInput && messageCount) {
            messageInput.addEventListener('input', () => {
                messageCount.textContent = `${messageInput.value.length} / 1200`;
            });
        }

        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const results = fields.map(validateField);

            const firstInvalid = fields.find((field) =>
                !field.validate(
                    document.getElementById(field.id)?.value || '',
                    document.getElementById(field.id)
                )
            );

            if (results.some((result) => !result)) {
                if (status) {
                    status.textContent =
                        'Please review the highlighted fields before continuing.';
                    status.classList.add('is-error');
                }

                const firstInput = firstInvalid &&
                    document.getElementById(firstInvalid.id);

                if (firstInput) firstInput.focus();

                return;
            }

            if (status) {
                status.textContent =
                    'All fields passed validation. This class demonstration does not send or store your message.';
                status.classList.remove('is-error');
            }

            contactForm.reset();

            fields.forEach((field) => {
                const input = document.getElementById(field.id);
                const error = document.getElementById(field.error);

                if (input) input.removeAttribute('aria-invalid');
                if (error) error.textContent = '';
            });

            if (messageCount) {
                messageCount.textContent = '0 / 1200';
            }
        });
    }
})();
