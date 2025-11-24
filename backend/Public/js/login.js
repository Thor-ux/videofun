/* 
  🧸 Animated Bear Login Script
  Based on Dribbble inspiration by Neo
  Clean modular rewrite by ChatGPT
*/

document.addEventListener("DOMContentLoaded", () => {
  const usernameInput = document.querySelector(".username");
  const passwordInput = document.querySelector(".password");
  const showPasswordButton = document.querySelector(".password-button");
  const face = document.querySelector(".face");
  const hands = document.querySelectorAll(".hand");
  const tongue = document.querySelector(".tongue");

  // 🫶 Animate head rotation when typing username
  usernameInput?.addEventListener("focus", () => {
    resetHands();
  });

  usernameInput?.addEventListener("blur", () => {
    face.style.setProperty("--rotate-head", "0deg");
  });

  usernameInput?.addEventListener(
    "input",
    throttle((event) => {
      const length = Math.min(event.target.value.length - 16, 19);
      face.style.setProperty("--rotate-head", `${-length}deg`);
    }, 100)
  );

  // 😶 Hide hands when focusing password
  passwordInput?.addEventListener("focus", () => {
    hands.forEach((hand) => hand.classList.add("hide"));
    tongue?.classList.remove("breath");
  });

  passwordInput?.addEventListener("blur", () => {
    resetHands();
    tongue?.classList.add("breath");
  });

  // 👀 Toggle password visibility
  showPasswordButton?.addEventListener("click", () => {
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      hands.forEach((hand) => {
        hand.classList.remove("hide");
        hand.classList.add("peek");
      });
    } else {
      passwordInput.type = "password";
      resetHands();
    }
  });

  // 🧠 Helper functions
  function resetHands() {
    hands.forEach((hand) => {
      hand.classList.remove("hide", "peek");
    });
  }

  function throttle(fn, wait) {
    let inThrottle;
    return function (...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), wait);
      }
    };
  }
});
