function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  function initializeBookingForm(checkInSelector, checkOutSelector) {
    const checkInElement = document.querySelector(checkInSelector);
    const checkOutElement = document.querySelector(checkOutSelector);
  
    checkInElement.setAttribute('min', getTodayDate());
    checkOutElement.setAttribute('min', getTodayDate());
  
    function setMinCheckOutDate() {
      const checkInDate = checkInElement.value;
      if (checkInDate) {
        const checkIn = new Date(checkInDate);
        checkIn.setDate(checkIn.getDate() + 1);
  
        const year = checkIn.getFullYear();
        const month = (checkIn.getMonth() + 1).toString().padStart(2, '0');
        const day = checkIn.getDate().toString().padStart(2, '0');
  
        const checkOutDate = `${year}-${month}-${day}`;
        checkOutElement.setAttribute('min', checkOutDate);
        checkOutElement.value = checkOutDate;
        checkOutElement.removeAttribute('readonly');
      }
    }
  
    checkInElement.addEventListener('change', setMinCheckOutDate);
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    initializeBookingForm('#checkIn', '#checkOut');
  });
  