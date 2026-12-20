// =======================================
// LOOK-IN SOCIAL NETWORK
// Main JavaScript
// =======================================

// DEMO OWNER ACCOUNT
// For a real website, admin permissions must be
// checked by a secure backend, not browser JavaScript.

const OWNER_EMAIL = "owner@lookin.demo";
const OWNER_PASSWORD = "LookInOwner2026!";

let currentUser = JSON.parse(localStorage.getItem("lookinCurrentUser")) || null;
let pendingPhoto = "";
let pendingPostPhoto = "";

// DATABASE DEMONSTRATION
function getUsers() {
    return JSON.parse(localStorage.getItem("lookinUsers")) || [];
}

function saveUsers(users) {
    localStorage.setItem("lookinUsers", JSON.stringify(users));
}

function getPosts() {
    return JSON.parse(localStorage.getItem("lookinPosts")) || [];
}

function savePosts(posts) {
    localStorage.setItem("lookinPosts", JSON.stringify(posts));
}

function getInvites() {
    return JSON.parse(localStorage.getItem("lookinInvites")) || [];
}

function saveInvites(invites) {
    localStorage.setItem("lookinInvites", JSON.stringify(invites));
}

const defaultPhoto =
    "https://placehold.co/150x150/7052d8/ffffff?text=LOOK-IN";

// =======================================
// IMAGE UPLOAD
// =======================================

function readImage(file, callback) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    if (file.size > 1024 * 1024) {
        alert("Please choose an image smaller than 1MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {
        callback(event.target.result);
    };

    reader.readAsDataURL(file);
}

document.getElementById("regPhoto").addEventListener("change", function() {
    readImage(this.files[0], image => {
        pendingPhoto = image;
    });
});

document.getElementById("postPhoto").addEventListener("change", function() {
    readImage(this.files[0], image => {
        pendingPostPhoto = image;
    });
});


// =======================================
// SWITCH SIGNUP AND LOGIN
// =======================================

function switchAuth(type) {
    document.getElementById("signupForm").hidden = type !== "signup";
    document.getElementById("loginForm").hidden = type !== "login";

    document.getElementById("authMessage").textContent = "";
}


// =======================================
// REGISTRATION
// =======================================

function register() {
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const phone = document.getElementById("regPhone").value.trim();
    const password = document.getElementById("regPassword").value;
    const code = document.getElementById("inviteCode").value.trim();

    const message = document.getElementById("authMessage");

    if (!name || !email || !phone || !password || !code) {
        message.textContent = "Please complete all registration fields.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Enter a valid email address.";
        return;
    }

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
        message.textContent = "Enter your phone in international format, e.g. +2348012345678.";
        return;
    }

    if (password.length < 10) {
        message.textContent = "Password must contain at least 10 characters.";
        return;
    }

    const users = getUsers();

    if (users.some(user => user.email === email || user.phone === phone)) {
        message.textContent = "This email or phone is already registered.";
        return;
    }

    const invites = getInvites();

    const invite = invites.find(item =>
        item.code === code &&
        item.email === email &&
        item.phone === phone &&
        !item.used
    );

    if (!invite) {
        message.textContent = "Invalid invitation code. Contact the Look-In administrator.";
        return;
    }

    const user = {
        id: Date.now(),
        name: name,
        email: email,
        phone: phone,
        password: password,
        photo: pendingPhoto || defaultPhoto,
        role: "user",
        createdAt: new Date().toISOString()
    };

    users.push(user);
    saveUsers(users);

    invite.used = true;
    saveInvites(invites);

    currentUser = user;
    localStorage.setItem("lookinCurrentUser", JSON.stringify(user));

    message.textContent = "Welcome to Look-In!";

    startApp();
}


// =======================================
// LOGIN
// =======================================

function login() {
    const email = document.getElementById("loginEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("loginPassword").value;

    const message = document.getElementById("authMessage");

    // DEMO OWNER LOGIN
    if (email === OWNER_EMAIL && password === OWNER_PASSWORD) {
        currentUser = {
            id: "owner",
            name: "Look-In Owner",
            email: OWNER_EMAIL,
            phone: "",
            photo: defaultPhoto,
            role: "admin"
        };

        localStorage.setItem("lookinCurrentUser", JSON.stringify(currentUser));
        startApp();
        return;
    }

    const users = getUsers();

    const user = users.find(item =>
        item.email === email && item.password === password
    );

    if (!user) {
        message.textContent = "Incorrect email or password.";
        return;
    }

    currentUser = user;

    localStorage.setItem("lookinCurrentUser", JSON.stringify(user));

    startApp();
}


// =======================================
// START WEBSITE
// =======================================

function startApp() {
    document.getElementById("authPage").hidden = true;
    document.getElementById("app").hidden = false;

    updateProfile();

    if (currentUser.role === "admin") {
        document.getElementById("adminButton").hidden = false;
    } else {
        document.getElementById("adminButton").hidden = true;
    }

    showPage("home");
    displayPosts();
    displayFriends();
}


// =======================================
// PAGE NAVIGATION
// =======================================

function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.hidden = true;
    });

    const selected = document.getElementById(page);

    if (selected) {
        selected.hidden = false;
    }

    if (page === "home") displayPosts();
    if (page === "profile") displayMyPosts();
    if (page === "friends") displayFriends();
    if (page === "admin") displayAdmin();
}


// =======================================
// PROFILE
// =======================================

function updateProfile() {
    if (!currentUser) return;

    document.getElementById("sideName").textContent = currentUser.name;
    document.getElementById("sidePhoto").src = currentUser.photo;

    document.getElementById("profileName").textContent = currentUser.name;
    document.getElementById("profileEmail").textContent = currentUser.email;
    document.getElementById("profilePhone").textContent = currentUser.phone || "Owner account";

    document.getElementById("profilePhoto").src = currentUser.photo;
}

function changeProfilePhoto() {
    const file = document.getElementById("changePhoto").files[0];

    readImage(file, image => {
        currentUser.photo = image;

        if (currentUser.role !== "admin") {
            const users = getUsers();
            const index = users.findIndex(user => user.id === currentUser.id);

            if (index !== -1) {
                users[index].photo = image;
                saveUsers(users);
            }
        }

        localStorage.setItem("lookinCurrentUser", JSON.stringify(currentUser));

        updateProfile();

        alert("Profile picture updated!");
    });
}


// =======================================
// CREATE POSTS
// =======================================

function createPost() {
    const text = document.getElementById("postText").value.trim();

    if (!text && !pendingPostPhoto) {
        alert("Write something or choose a picture.");
        return;
    }

    const posts = getPosts();

    posts.unshift({
        id: Date.now(),
        userId: currentUser.id,
        name: currentUser.name,
        photo: currentUser.photo,
        body: text,
        image: pendingPostPhoto,
        likes: [],
        comments: [],
        date: new Date().toISOString()
    });

    savePosts(posts);

    document.getElementById("postText").value = "";
    document.getElementById("postPhoto").value = "";

    pendingPostPhoto = "";

    displayPosts();

    alert("Your post has been published!");
}


// =======================================
// DISPLAY POSTS
// =======================================

function displayPosts() {
    const container = document.getElementById("postContainer");

    if (!container || !currentUser) return;

    const posts = getPosts();

    container.innerHTML = "";

    if (posts.length === 0) {
        container.innerHTML = "<p>No posts yet. Be the first to share!</p>";
        return;
    }

    posts.forEach(post => {
        const article = document.createElement("div");

        article.className = "post";

        const header = document.createElement("div");
        header.className = "post-header";

        const avatar = document.createElement("img");
        avatar.src = post.photo || defaultPhoto;
        avatar.alt = "Profile picture";

        const author = document.createElement("strong");
        author.textContent = post.name;

        header.append(avatar, author);

        const body = document.createElement("p");
        body.textContent = post.body;

        const image = document.createElement("img");

        if (post.image) {
            image.src = post.image;
            image.className = "post-image";
            image.alt = "Post image";
        }

        const actions = document.createElement("div");
        actions.className = "post-actions";

        const like = document.createElement("button");
        like.textContent = "❤️ Like (" + post.likes.length + ")";
        like.onclick = () => likePost(post.id);

        const comment = document.createElement("button");
        comment.textContent = "💬 Comment (" + post.comments.length + ")";
        comment.onclick = () => commentPost(post.id);

        const share = document.createElement("button");
        share.textContent = "↗ Share";
        share.onclick = () => sharePost(post.id);

        actions.append(like, comment, share);

        const comments = document.createElement("div");

        post.comments.forEach(item => {
            const p = document.createElement("p");
            p.textContent = item.name + ": " + item.text;
            comments.appendChild(p);
        });

        article.append(header, body);

        if (post.image) article.appendChild(image);

        article.append(actions, comments);

        container.appendChild(article);
    });
}


// =======================================
// LIKE POSTS
// =======================================

function likePost(id) {
    const posts = getPosts();

    const post = posts.find(item => item.id === id);

    if (!post) return;

    const index = post.likes.indexOf(currentUser.id);

    if (index === -1) {
        post.likes.push(currentUser.id);
    } else {
        post.likes.splice(index, 1);
    }

    savePosts(posts);
    displayPosts();
}


// =======================================
// COMMENT ON POSTS
// =======================================

function commentPost(id) {
    const text = prompt("Write your comment:");

    if (!text || !text.trim()) return;

    const posts = getPosts();

    const post = posts.find(item => item.id === id);

    if (!post) return;

    post.comments.push({
        name: currentUser.name,
        text: text.trim()
    });

    savePosts(posts);
    displayPosts();
}


// =======================================
// SHARE POSTS
// =======================================

function sharePost(id) {
    const post = getPosts().find(item => item.id === id);

    if (!post) return;

    const text = post.name + ": " + post.body;

    if (navigator.share) {
        navigator.share({
            title: "Look-In",
            text: text
        }).catch(() => {});
    } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text)
            .then(() => alert("Post text copied!"))
            .catch(() => alert(text));
    } else {
        alert(text);
    }
}


// =======================================
// EXPLORE PEOPLE AND POSTS
// =======================================

function searchContent() {
    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const results = document.getElementById("searchResults");

    results.innerHTML = "";

    const users = getUsers().filter(user =>
        user.name.toLowerCase().includes(search)
    );

    const posts = getPosts().filter(post =>
        post.body.toLowerCase().includes(search) ||
        post.name.toLowerCase().includes(search)
    );

    users.forEach(user => {
        const card = document.createElement("div");
        card.className = "user-card";

        const photo = document.createElement("img");
        photo.src = user.photo;

        const name = document.createElement("strong");
        name.textContent = user.name;

        card.append(photo, name);
        results.appendChild(card);
    });

    posts.forEach(post => {
        const card = document.createElement("div");
        card.className = "post";
        card.textContent = post.name + ": " + post.body;
        results.appendChild(card);
    });

    if (!users.length && !posts.length) {
        results.textContent = "No results found.";
    }
}


// =======================================
// FRIENDS / MEMBERS
// =======================================

function displayFriends() {
    const container = document.getElementById("friendsList");

    if (!container) return;

    container.innerHTML = "";

    getUsers().forEach(user => {
        const card = document.createElement("div");
        card.className = "user-card";

        const photo = document.createElement("img");
        photo.src = user.photo;

        const name = document.createElement("strong");
        name.textContent = user.name;

        card.append(photo, name);
        container.appendChild(card);
    });
}


// =======================================
// CHAT DEMONSTRATION
// =======================================

function sendMessage() {
    const input = document.getElementById("chatInput");
    const text = input.value.trim();

    if (!text) return;

    const messages = document.getElementById("chatMessages");

    const message = document.createElement("div");
    message.className = "message";

    const sender = document.createElement("strong");
    sender.textContent = currentUser.name + ": ";

    const content = document.createElement("span");
    content.textContent = text;

    message.append(sender, content);

    messages.appendChild(message);

    input.value = "";

    messages.scrollTop = messages.scrollHeight;
}


// =======================================
// PROFILE POSTS
// =======================================

function displayMyPosts() {
    const container = document.getElementById("myPosts");

    container.innerHTML = "";

    const posts = getPosts().filter(post =>
        post.userId === currentUser.id
    );

    if (!posts.length) {
        container.textContent = "You haven't published any posts yet.";
        return;
    }

    posts.forEach(post => {
        const item = document.createElement("div");
        item.className = "post";
        item.textContent = post.body;

        if (post.image) {
            const image = document.createElement("img");
            image.src = post.image;
            image.className = "post-image";
            item.appendChild(image);
        }

        container.appendChild(item);
    });
}


// =======================================
// ADMIN INVITATION MANAGEMENT
// =======================================

function createInvite() {
    if (!currentUser || currentUser.role !== "admin") {
        alert("Administrator access required.");
        return;
    }

    const email = document.getElementById("inviteEmail")
        .value.trim().toLowerCase();

    const phone = document.getElementById("invitePhone")
        .value.trim();

    if (!email || !phone) {
        alert("Enter the user's email and phone number.");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^\+[1-9]\d{7,14}$/.test(phone)) {
        alert("Enter a valid email and international phone number.");
        return;
    }

    const code = String(
        Math.floor(100000 + Math.random() * 900000)
    );

    const invites = getInvites();

    invites.push({
        email: email,
        phone: phone,
        code: code,
        used: false
    });

    saveInvites(invites);

    document.getElementById("generatedCode").textContent =
        "Invitation code: " + code;

    alert(
        "Invitation created. In this demo, you must manually send the code to the approved person."
    );
}


// =======================================
// ADMIN DASHBOARD
// =======================================

function displayAdmin() {
    if (!currentUser || currentUser.role !== "admin") {
        alert("You do not have permission to access this page.");
        showPage("home");
        return;
    }

    const container = document.getElementById("adminUsers");

    container.innerHTML = "";

    getUsers().forEach(user => {
        const card = document.createElement("div");
        card.className = "user-card";

        const photo = document.createElement("img");
        photo.src = user.photo;

        const name = document.createElement("strong");
        name.textContent = user.name + " - " + user.email;

        card.append(photo, name);
        container.appendChild(card);
    });
}


// =======================================
// LOGOUT
// =======================================

function logout() {
    if (!confirm("Are you sure you want to logout?")) return;

    currentUser = null;

    localStorage.removeItem("lookinCurrentUser");

    document.getElementById("app").hidden = true;
    document.getElementById("authPage").hidden = false;

    document.getElementById("loginEmail").value = "";
    document.getElementById("loginPassword").value = "";
    document.getElementById("authMessage").textContent = "";

    switchAuth("login");
}


// =======================================
// AUTOMATIC LOGIN CHECK
// =======================================

if (currentUser) {
    startApp();
} else {
    switchAuth("signup");
}

console.log("LOOK-IN is ready!");
console.log("Connect. Chat. Explore.");