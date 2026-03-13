document.addEventListener("DOMContentLoaded", () => {

  if (localStorage.getItem("auth_token")) {
    window.location.href = "dashboard.html";
    return;
  }

  const API_BASE_URL = "http://localhost:5000/api"; 

  
  const authForm = document.getElementById("authForm");
  const inputName = document.getElementById("inputName");
  const inputEmail = document.getElementById("inputEmail");
  const inputPassword = document.getElementById("inputPassword");
  const nameField = document.getElementById("nameField");

  const formTitle = document.getElementById("formTitle");
  const formSubtitle = document.getElementById("formSubtitle");
  const btnSubmit = document.getElementById("btnSubmit");
  const btnSubmitText = document.getElementById("btnSubmitText");
  const btnSubmitIcon = document.getElementById("btnSubmitIcon");
  const forgotPasswordLink = document.getElementById("forgotPasswordLink");

  const togglePrefix = document.getElementById("togglePrefix");
  const btnToggleMode = document.getElementById("btnToggleMode");

  const btnTogglePassword = document.getElementById("btnTogglePassword");
  const iconPassword = document.getElementById("iconPassword");

  
  let isLoginMode = true;

  
  btnTogglePassword.addEventListener("click", () => {
    if (inputPassword.type === "password") {
      inputPassword.type = "text";
      iconPassword.textContent = "visibility_off";
    } else {
      inputPassword.type = "password";
      iconPassword.textContent = "visibility";
    }
  });

  
  btnToggleMode.addEventListener("click", () => {
    isLoginMode = !isLoginMode;
    authForm.reset(); 

    if (isLoginMode) {
      
      formTitle.textContent = "Sign In";
      formSubtitle.textContent = "Please enter your details to sign in";
      nameField.classList.add("hidden");
      inputName.removeAttribute("required");
      forgotPasswordLink.classList.remove("hidden");
      btnSubmitText.textContent = "Sign In";
      btnSubmitIcon.textContent = "arrow_forward";
      togglePrefix.textContent = "Don't have an account?";
      btnToggleMode.textContent = "Create an account";
    } else {
     
      formTitle.textContent = "Create Account";
      formSubtitle.textContent = "Sign up to start building your library";
      nameField.classList.remove("hidden");
      inputName.setAttribute("required", "true");
      forgotPasswordLink.classList.add("hidden");
      btnSubmitText.textContent = "Sign Up";
      btnSubmitIcon.textContent = "person_add";
      togglePrefix.textContent = "Already have an account?";
      btnToggleMode.textContent = "Sign in";
    }
  });


  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = inputEmail.value.trim();
    const password = inputPassword.value;
    const name = inputName.value.trim();


    
    const endpoint = isLoginMode ? "/auth/login" : "/auth/register";
    const payload = isLoginMode
      ? { email, password }
      : { name, email, password };

    
    btnSubmit.disabled = true;
    btnSubmitText.textContent = "Please wait...";
    btnSubmitIcon.textContent = "sync";
    btnSubmitIcon.classList.add("animate-spin");

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        if (isLoginMode) {
         
          localStorage.setItem("auth_token", data.token);

          Swal.fire({
            icon: "success",
            title: "Welcome Back!",
            text: "Memasuki Dashboard...",
            showConfirmButton: false,
            timer: 1500,
          }).then(() => {
            window.location.href = "dashboard.html";
          });
        } else {
          
          Swal.fire({
            icon: "success",
            title: "Account Created!",
            text: "Pendaftaran berhasil. Silakan Sign In.",
            confirmButtonColor: "#16439c",
          }).then(() => {
            
            btnToggleMode.click();
          });
        }
      } else {
        
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: data.message || "Terjadi kesalahan.",
          confirmButtonColor: "#16439c",
        });
      }
    } catch (error) {
      console.error("Fetch error:", error);
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Tidak dapat terhubung ke server backend.",
        confirmButtonColor: "#16439c",
      });
    } finally {
     
      btnSubmit.disabled = false;
      btnSubmitIcon.classList.remove("animate-spin");
      if (isLoginMode) {
        btnSubmitText.textContent = "Sign In";
        btnSubmitIcon.textContent = "arrow_forward";
      } else {
        btnSubmitText.textContent = "Sign Up";
        btnSubmitIcon.textContent = "person_add";
      }
    }
  });
});
