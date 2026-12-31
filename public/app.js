const form = document.getElementById("enrol-form");
const select = document.getElementById("course-select");
const message = document.getElementById("form-message");
const payButton = document.getElementById("pay-button");
document.getElementById("year").textContent = new Date().getFullYear();

document.querySelectorAll(".choose-course").forEach(button => {
  button.addEventListener("click", () => {
    select.value = button.dataset.course;
    document.getElementById("enrol").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelector(".menu-toggle").addEventListener("click", event => {
  const nav = document.getElementById("nav");
  const open = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "";
  payButton.disabled = true;
  payButton.textContent = "Connecting to Paystack…";
  const values = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    const result = await response.json();
    if (!response.ok || !result.authorization_url) throw new Error(result.message || "Unable to start checkout.");
    window.location.href = result.authorization_url;
  } catch (error) {
    message.textContent = error.message || "Something went wrong. Please try again.";
    payButton.disabled = false;
    payButton.textContent = "Continue to Paystack";
  }
});
