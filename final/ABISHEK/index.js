function togglePassword() {
    let password = document.getElementById("login-password");
    let eyeIcon = document.querySelector(".eye i");
    
    if (password.type === "password") {
        password.type = "text";
        eyeIcon.classList.remove("fa-eye");
        eyeIcon.classList.add("fa-eye-slash");
    } else {
        password.type = "password";
        eyeIcon.classList.remove("fa-eye-slash");
        eyeIcon.classList.add("fa-eye");
    }
}

function showError(elementId, message) {
    const errorDiv = document.getElementById(elementId);
    errorDiv.style.display = "block";
    errorDiv.textContent = message;
    
    setTimeout(() => {
        errorDiv.style.display = "none";
    }, 5000);
}

function showSuccess(elementId, message) {
    const successDiv = document.getElementById(elementId);
    successDiv.style.display = "block";
    successDiv.textContent = message;
    
    setTimeout(() => {
        successDiv.style.display = "none";
    }, 5000);
}

function loginWithEmail() {
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    
    if (!email || !password) {
        showError("login-error", "Please fill in all fields");
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError("login-error", "Please enter a valid email address");
        return;
    }
    
    const loginBtn = document.querySelector(".login-box button");
    const originalText = loginBtn.textContent;
    loginBtn.textContent = "Logging in...";
    loginBtn.disabled = true;
    
    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            showSuccess("login-success", "Login successful! Redirecting...");
            
            document.getElementById("login-email").value = "";
            document.getElementById("login-password").value = "";
            
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 2000);
        })
        .catch((error) => {
            let errorMessage = "Login failed: ";
            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage += "No account found with this email";
                    break;
                case 'auth/wrong-password':
                    errorMessage += "Incorrect password";
                    break;
                case 'auth/invalid-email':
                    errorMessage += "Invalid email address";
                    break;
                case 'auth/user-disabled':
                    errorMessage += "This account has been disabled";
                    break;
                case 'auth/too-many-requests':
                    errorMessage += "Too many failed attempts. Try again later";
                    break;
                default:
                    errorMessage += error.message;
            }
            showError("login-error", errorMessage);
        })
        .finally(() => {
            loginBtn.textContent = originalText;
            loginBtn.disabled = false;
        });
}

auth.onAuthStateChanged((user) => {
    if (user) {
        console.log("User is logged in:", user.email);
    }
});