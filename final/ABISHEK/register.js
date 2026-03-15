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

function registerWithEmail() {
    const name = document.getElementById("register-name").value;
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;
    const confirmPassword = document.getElementById("register-confirm-password").value;
    
    if (!name || !email || !password || !confirmPassword) {
        showError("register-error", "Please fill in all fields");
        return;
    }
    
    if (password.length < 6) {
        showError("register-error", "Password must be at least 6 characters");
        return;
    }
    
    if (password !== confirmPassword) {
        showError("register-error", "Passwords do not match");
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError("register-error", "Please enter a valid email address");
        return;
    }
    
    const registerBtn = document.querySelector(".create-account");
    const originalText = registerBtn.textContent;
    registerBtn.textContent = "Creating account...";
    registerBtn.disabled = true;
    
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            return userCredential.user.updateProfile({
                displayName: name
            }).then(() => {
                return userCredential.user.sendEmailVerification();
            }).then(() => {
                showSuccess("register-success", "Account created successfully! Verification email sent. Redirecting...");
                
                document.getElementById("register-name").value = "";
                document.getElementById("register-email").value = "";
                document.getElementById("register-password").value = "";
                document.getElementById("register-confirm-password").value = "";
                
                setTimeout(() => {
                    window.location.href = "dashboard.html";
                }, 3000);
            });
        })
        .catch((error) => {
            let errorMessage = "Registration failed: ";
            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorMessage += "Email is already registered";
                    break;
                case 'auth/invalid-email':
                    errorMessage += "Invalid email address";
                    break;
                case 'auth/weak-password':
                    errorMessage += "Password is too weak";
                    break;
                default:
                    errorMessage += error.message;
            }
            showError("register-error", errorMessage);
        })
        .finally(() => {
            registerBtn.textContent = originalText;
            registerBtn.disabled = false;
        });
}

function registerWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();
    
    provider.addScope('profile');
    provider.addScope('email');
    
    const googleBtn = document.querySelectorAll(".oauth-btn")[0];
    const originalText = googleBtn.innerHTML;
    googleBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';
    googleBtn.disabled = true;
    
    auth.signInWithPopup(provider)
        .then((result) => {
            const user = result.user;
            showSuccess("register-success", `Welcome ${user.displayName}! Google account connected. Redirecting...`);
            
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 2000);
        })
        .catch((error) => {
            console.error("Google registration error:", error);
            
            let errorMessage = "Google registration failed: ";
            switch (error.code) {
                case 'auth/popup-closed-by-user':
                    errorMessage += "Popup was closed before completing sign in";
                    break;
                case 'auth/cancelled-popup-request':
                    errorMessage += "Sign in was cancelled";
                    break;
                case 'auth/popup-blocked':
                    errorMessage += "Popup was blocked by browser";
                    break;
                default:
                    errorMessage += error.message;
            }
            showError("register-error", errorMessage);
        })
        .finally(() => {
            setTimeout(() => {
                googleBtn.innerHTML = originalText;
                googleBtn.disabled = false;
            }, 1000);
        });
}

function registerWithFacebook() {
    const provider = new firebase.auth.FacebookAuthProvider();
    
    provider.addScope('email');
    provider.addScope('public_profile');
    
    const facebookBtn = document.querySelectorAll(".oauth-btn")[1];
    const originalText = facebookBtn.innerHTML;
    facebookBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';
    facebookBtn.disabled = true;
    
    auth.signInWithPopup(provider)
        .then((result) => {
            const user = result.user;
            const credential = firebase.auth.FacebookAuthProvider.credentialFromResult(result);
            const accessToken = credential.accessToken;
            
            console.log("Facebook access token:", accessToken);
            
            showSuccess("register-success", `Welcome ${user.displayName}! Facebook account connected. Redirecting...`);
            
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 2000);
        })
        .catch((error) => {
            console.error("Facebook registration error:", error);
            
            let errorMessage = "Facebook registration failed: ";
            switch (error.code) {
                case 'auth/account-exists-with-different-credential':
                    errorMessage += "An account already exists with the same email but different sign-in method";
                    break;
                case 'auth/auth-domain-config-required':
                    errorMessage += "Authentication domain configuration required";
                    break;
                case 'auth/popup-closed-by-user':
                    errorMessage += "Popup was closed before completing sign in";
                    break;
                case 'auth/cancelled-popup-request':
                    errorMessage += "Sign in was cancelled";
                    break;
                case 'auth/popup-blocked':
                    errorMessage += "Popup was blocked by browser. Please allow popups for this site";
                    break;
                default:
                    errorMessage += error.message;
            }
            showError("register-error", errorMessage);
        })
        .finally(() => {
            setTimeout(() => {
                facebookBtn.innerHTML = originalText;
                facebookBtn.disabled = false;
            }, 1000);
        });
}

auth.onAuthStateChanged((user) => {
    if (user) {
        console.log("User is logged in:", user.email);
    }
});