document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
});



function handleClockIn() {
                const name = document.getElementById('name').value;
                const statusMessage = document.getElementById('statusMessage');

                
                statusMessage.textContent = `Clocked IN successfully at: ${new Date().toLocaleTimeString()}!`;
                statusMessage.style.color = 'green';
}


function handleClockOut() {
                const name = document.getElementById('name').value;
                const statusMessage = document.getElementById('statusMessage');
                if (!name) {
                    statusMessage.textContent = "Please select your name first!";
                    statusMessage.style.color = 'orange';
                    return;
}

console.log(`Attempting to clock out for: ${name}`);

                statusMessage.textContent = `Clocked OUT successfully at: ${new Date().toLocaleTimeString()}!`;
                statusMessage.style.color = 'red';
}

