
// EVENTIFY BOOKING FORM VALIDATION

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // Get form values

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const eventType = document.getElementById("eventType").value;
        const packagePrice = document.getElementById("package").value;
        const eventDate = document.getElementById("eventDate").value;
        const guests = document.getElementById("guests").value;
        const requests = document.getElementById("requests").value;

        // Name Validation

        if (name.length < 3) {
            alert("Please enter a valid name.");
            return;
        }

        // Email Validation

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        // Phone Validation

        const phonePattern = /^(?:\+94|0)?7[0-9]{8}$/;

        if (!phonePattern.test(phone)) {
            alert("Please enter a valid Sri Lankan mobile number.");
            return;
        }

        // Event Type Validation

        if (eventType === "") {
            alert("Please select an event type.");
            return;
        }

        // Package Validation

        if (packagePrice === "") {
            alert("Please select an event package.");
            return;
        }

        // Event Date Validation

        const selectedDate = new Date(eventDate + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!eventDate || selectedDate < today) {
            alert("Please select a valid future event date.");
            return;
        }

        // Guests Validation

        if (guests === "" || Number(guests) < 1 ||
            !Number.isInteger(Number(guests))) {
            alert("Please enter a valid number of guests.");
            return;
        }

        // Get selected additional services

        const selectedServices = [];

        document.querySelectorAll(".extra:checked").forEach(function(service) {

            selectedServices.push({
                name: service.parentElement.textContent
                    .replace("Remove", "")
                    .trim(),
                price: Number(service.value)
            });

        });

        // Calculate costs

        const packageCost = Number(packagePrice);
        const guestCost = Number(guests) * 500;

        const extraCost = selectedServices.reduce(function(total, service) {
            return total + service.price;
        }, 0);

        const totalCost = packageCost + guestCost + extraCost;

        // Booking Details

        const booking = {

            name: name,
            email: email,
            phone: phone,
            eventType: eventType,
            packagePrice: packagePrice,
            eventDate: eventDate,
            guests: guests,
            requests: requests,
            selectedServices: selectedServices,
            guestCost: guestCost,
            extraCost: extraCost,
            totalCost: totalCost

        };

        // Save Booking

        localStorage.setItem(
            "eventifyBooking",
            JSON.stringify(booking)
        );

        alert("Booking submitted successfully!");

        bookingForm.reset();

        calculateBudget();

    });

}


// EVENTIFY BUDGET CALCULATOR

const packageSelect = document.getElementById("package");
const guestInput = document.getElementById("guests");

function calculateBudget() {

    if (!packageSelect || !guestInput) return;

    let packageCost = Number(packageSelect.value) || 0;

    let guests = Number(guestInput.value) || 0;

    // Guest charge: Rs. 500 per guest

    let guestCost = guests * 500;

    // Additional services cost

    let extraCost = 0;

    document.querySelectorAll(".extra:checked").forEach(function(service) {

        extraCost += Number(service.value);

    });

    // Total cost

    let totalCost = packageCost + guestCost + extraCost;

    // Display results

    document.getElementById("packageCost").textContent =
        packageCost.toLocaleString();

    document.getElementById("guestCost").textContent =
        guestCost.toLocaleString();

    document.getElementById("extraCost").textContent =
        extraCost.toLocaleString();

    document.getElementById("totalCost").textContent =
        totalCost.toLocaleString();

}


// Listen for changes

if (packageSelect && guestInput) {

    packageSelect.addEventListener("change", calculateBudget);

    guestInput.addEventListener("input", calculateBudget);

    document.querySelectorAll(".extra").forEach(function(service) {

        service.addEventListener("change", calculateBudget);

    });

    calculateBudget();

}


// DYNAMIC SERVICE MANAGEMENT

const addServiceBtn = document.getElementById("addServiceBtn");

if (addServiceBtn) {

    addServiceBtn.addEventListener("click", function() {

        const serviceName =
            document.getElementById("newServiceName").value.trim();

        const servicePrice =
            Number(document.getElementById("newServicePrice").value);

        if (serviceName === "" || !Number.isFinite(servicePrice) ||
            servicePrice <= 0) {

            alert("Please enter a valid service name and price.");
            return;

        }

        const container =
            document.getElementById("dynamicServices");

        const serviceDiv = document.createElement("div");

        serviceDiv.className = "dynamic-service";

        const label = document.createElement("label");

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "extra";
        checkbox.value = servicePrice;

        const serviceText = document.createTextNode(
            serviceName + " - Rs. " + servicePrice.toLocaleString() + " "
        );

        const removeBtn = document.createElement("button");

        removeBtn.type = "button";
        removeBtn.className = "remove-service";
        removeBtn.textContent = "Remove";

        label.appendChild(checkbox);
        label.appendChild(serviceText);
        label.appendChild(removeBtn);

        serviceDiv.appendChild(label);

        container.appendChild(serviceDiv);

        // Remove service

        removeBtn.addEventListener("click", function() {

            serviceDiv.remove();

            calculateBudget();

        });

        // Update budget

        checkbox.addEventListener("change", calculateBudget);

        // Clear input fields

        document.getElementById("newServiceName").value = "";

        document.getElementById("newServicePrice").value = "";

        calculateBudget();

    });

}


// RETRIEVE LAST SAVED BOOKING

const loadBookingBtn = document.getElementById("loadBookingBtn");

if (loadBookingBtn) {

    loadBookingBtn.addEventListener("click", function() {

        const savedBooking = localStorage.getItem("eventifyBooking");

        if (!savedBooking) {
            alert("No saved booking found!");
            return;
        }

        const booking = JSON.parse(savedBooking);

        // Restore form details

        document.getElementById("name").value = booking.name || "";
        document.getElementById("email").value = booking.email || "";
        document.getElementById("phone").value = booking.phone || "";
        document.getElementById("eventType").value = booking.eventType || "";
        document.getElementById("package").value = booking.packagePrice || "";
        document.getElementById("eventDate").value = booking.eventDate || "";
        document.getElementById("guests").value = booking.guests || "";
        document.getElementById("requests").value = booking.requests || "";

        // Restore selected additional services

        document.querySelectorAll(".extra").forEach(function(service) {

            service.checked = (booking.selectedServices || []).some(function(savedService) {

                return Number(savedService.price) === Number(service.value);

            });

        });

        // Update budget calculator

        calculateBudget();

        alert("Last saved booking loaded successfully!");

    });

}


// EVENTIFY IMAGE SLIDER

const sliderImage = document.getElementById("sliderImage");

if (sliderImage) {

    // SIX GALLERY IMAGES

    const images = [

        {
            src: "https://images.unsplash.com/photo-1519741497674-611481863552",
            alt: "Wedding Event"
        },

        {
            src: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d",
            alt: "Birthday Event"
        },

        {
            src: "https://images.unsplash.com/photo-1511578314322-379afb476865",
            alt: "Corporate Event"
        },

        {
            src: "https://images.unsplash.com/photo-1768851142332-75f3d1b47452?auto=format&fit=crop&fm=jpg&q=80&w=1600",
            alt: "Elegant Hotel Banquet Hall"
        },

        {
            src: "https://images.unsplash.com/photo-1767070807074-67d5db511d78?auto=format&fit=crop&fm=jpg&q=80&w=1600",
            alt: "Beautiful Birthday Party Decoration"
        },

        {
            src: "https://images.unsplash.com/photo-1745682595597-8932b7f12169?auto=format&fit=crop&fm=jpg&q=80&w=1600",
            alt: "Luxury Ballroom"
        }

    ];

    let currentImage = 0;

    function showImage(index) {

        sliderImage.src = images[index].src;
        sliderImage.alt = images[index].alt;

    }

    // Next button

    document.getElementById("nextBtn").addEventListener("click", function() {

        currentImage = (currentImage + 1) % images.length;

        showImage(currentImage);

    });

    // Previous button

    document.getElementById("prevBtn").addEventListener("click", function() {

        currentImage = (currentImage - 1 + images.length) % images.length;

        showImage(currentImage);

    });

    // Automatic image changing

    setInterval(function() {

        currentImage = (currentImage + 1) % images.length;

        showImage(currentImage);

    }, 4000);

}


// EVENT PACKAGE SEARCH AND FILTER

const searchPackage = document.getElementById("searchPackage");
const eventFilter = document.getElementById("eventFilter");
const budgetFilter = document.getElementById("budgetFilter");
const resetFilter = document.getElementById("resetFilter");

const packageCards = document.querySelectorAll(".package-card");
const noResults = document.getElementById("noResults");

function filterPackages() {

    if (!searchPackage || !eventFilter || !budgetFilter) return;

    const searchText = searchPackage.value.toLowerCase();
    const selectedEvent = eventFilter.value;
    const selectedBudget = budgetFilter.value;

    let visibleCount = 0;

    packageCards.forEach(function(card) {

        const name = card.dataset.name.toLowerCase();
        const type = card.dataset.type;
        const price = Number(card.dataset.price);

        const matchesSearch = name.includes(searchText);

        const matchesEvent =
            selectedEvent === "all" || type === selectedEvent;

        const matchesBudget =
            selectedBudget === "all" ||
            price <= Number(selectedBudget);

        if (matchesSearch && matchesEvent && matchesBudget) {

            card.style.display = "block";
            visibleCount++;

        } else {

            card.style.display = "none";

        }

    });

    noResults.style.display =
        visibleCount === 0 ? "block" : "none";

}

if (searchPackage) {

    searchPackage.addEventListener("input", filterPackages);

    eventFilter.addEventListener("change", filterPackages);

    budgetFilter.addEventListener("change", filterPackages);

    resetFilter.addEventListener("click", function() {

        searchPackage.value = "";
        eventFilter.value = "all";
        budgetFilter.value = "all";

        filterPackages();

    });

}


// EVENTIFY DARK MODE / LIGHT MODE

const themeToggle = document.getElementById("themeToggle");

// Load saved theme

const savedTheme = localStorage.getItem("eventifyTheme");

if (savedTheme === "dark") {

    document.body.classList.add("dark-mode");

}

// Update button text

function updateThemeButton() {

    if (themeToggle) {

        if (document.body.classList.contains("dark-mode")) {

            themeToggle.textContent = "Light Mode";

        } else {

            themeToggle.textContent = "Dark Mode";

        }

    }

}

updateThemeButton();

// Change theme when button is clicked

if (themeToggle) {

    themeToggle.addEventListener("click", function() {

        document.body.classList.toggle("dark-mode");

        // Save selected theme

        if (document.body.classList.contains("dark-mode")) {

            localStorage.setItem("eventifyTheme", "dark");

        } else {

            localStorage.setItem("eventifyTheme", "light");

        }

        updateThemeButton();

    });

}


// CONTACT FORM VALIDATION

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const email = document.getElementById("contactEmail").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();

        const status = document.getElementById("contactStatus");

        if (name.length < 3) {
            alert("Please enter a valid name.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        if (subject.length < 3) {
            alert("Please enter a valid subject.");
            return;
        }

        if (message.length < 10) {
            alert("Message must contain at least 10 characters.");
            return;
        }

        status.textContent = "Your message has been submitted successfully!";
        status.style.color = "green";
        status.style.marginTop = "20px";
        status.style.fontWeight = "bold";

        contactForm.reset();

    });

}


/* HOME PAGE TWO VIDEO SLIDER */

const heroVideo = document.getElementById("heroVideo");

if (heroVideo) {

    const videoList = [
        "videos/wedding.mp4",
        "videos/birthday.mp4"
    ];

    let currentVideo = 0;

    heroVideo.addEventListener("ended", function () {

        currentVideo = (currentVideo + 1) % videoList.length;

        heroVideo.src = videoList[currentVideo];

        heroVideo.load();

        heroVideo.play().catch(function(error) {
            console.log("Video playback:", error);
        });

    });

}
