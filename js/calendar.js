// ===== Toast Notification =====
function sdShowToast(msg) {
  var existing = document.querySelector('.sd-toast');
  if (existing) existing.remove();
  var t = document.createElement('div');
  t.className = 'sd-toast';
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(function() { t.classList.add('show'); });
  setTimeout(function() { t.classList.add('hide'); setTimeout(function() { t.remove(); }, 300); }, 3000);
}

// ===== Snow Dunes Calendar Picker =====
function initCalendar(inputId, options) {
  const input = document.getElementById(inputId);
  if (!input) return;

  const opts = Object.assign({
    minDate: null,
    disabledDays: [],
    onSelect: null,
    showTimeSlots: true
  }, options);

  const today = new Date();
  let currentMonth = today.getMonth();
  let currentYear = today.getFullYear();
  let selectedDate = null;
  let selectedSlot = null;

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dayNames = ['SU','MO','TU','WE','TH','FR','SA'];

  // Randomly mark some days as "busy" or "limited"
  const busyDays = {};
  const limitedDays = {};
  function genStatus() {
    for (let m = 0; m < 12; m++) {
      for (let d = 1; d <= 31; d++) {
        const key = today.getFullYear() + '-' + m + '-' + d;
        const r = Math.random();
        if (r < 0.15) busyDays[key] = true;
        else if (r < 0.3) limitedDays[key] = true;
      }
    }
  }
  genStatus();

  // Create calendar wrapper (outside calendar box)
  const wrapper = document.createElement('div');
  wrapper.className = 'calendar-outer';

  // Calendar box
  const calBox = document.createElement('div');
  calBox.className = 'calendar';
  calBox.innerHTML = `
    <div class="calendar-header">
      <button type="button" class="cal-prev">‹</button>
      <span class="cal-title"></span>
      <button type="button" class="cal-next">›</button>
    </div>
    <div class="calendar-grid"></div>
  `;
  wrapper.appendChild(calBox);

  // Time slots area (outside calendar box)
  const timeArea = document.createElement('div');
  timeArea.className = 'time-slots-area';
  timeArea.style.display = 'none';
  timeArea.innerHTML = `
    <div class="time-loader" style="display:none;">
      <div class="sd-spinner"></div>
      <span>Loading available times...</span>
    </div>
    <div class="time-slots-content" style="display:none;"></div>
  `;
  wrapper.appendChild(timeArea);

  input.parentNode.insertBefore(wrapper, input.nextSibling);
  input.style.display = 'none';

  const title = calBox.querySelector('.cal-title');
  const grid = calBox.querySelector('.calendar-grid');
  const prevBtn = calBox.querySelector('.cal-prev');
  const nextBtn = calBox.querySelector('.cal-next');
  const timeLoader = timeArea.querySelector('.time-loader');
  const timeContent = timeArea.querySelector('.time-slots-content');

  function showTimeSlots(date) {
    if (!opts.showTimeSlots) return;
    timeArea.style.display = 'block';
    timeLoader.style.display = 'flex';
    timeContent.style.display = 'none';
    selectedSlot = null;

    setTimeout(function() {
      timeLoader.style.display = 'none';
      timeContent.style.display = 'block';

      const dayKey = date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate();
      let html = '';

      if (busyDays[dayKey]) {
        html = '<div class="time-slots-header" style="color:#e74c3c;">Fully Booked</div><div class="time-slots-desc">This day is fully booked. Please select another date.</div>';
      } else if (limitedDays[dayKey]) {
        html = '<div class="time-slots-header">Available Times</div>';
        html += '<div class="time-slots-list">';
        html += '<div class="time-slot" data-time="10:00 AM - 11:30 AM">10:00 AM - 11:30 AM</div>';
        html += '<div class="time-slot" data-time="11:30 AM - 1:00 PM">11:30 AM - 1:00 PM</div>';
        html += '<div class="time-slot booked" data-time="1:00 PM - 2:30 PM">1:00 PM - 2:30 PM</div>';
        html += '<div class="time-slot" data-time="2:30 PM - 4:00 PM">2:30 PM - 4:00 PM</div>';
        html += '<div class="time-slot booked" data-time="4:00 PM - 5:30 PM">4:00 PM - 5:30 PM</div>';
        html += '<div class="time-slot" data-time="5:30 PM - 7:00 PM">5:30 PM - 7:00 PM</div>';
        html += '<div class="time-slot booked" data-time="7:00 PM - 8:30 PM">7:00 PM - 8:30 PM</div>';
        html += '<div class="time-slot" data-time="8:30 PM - 10:00 PM">8:30 PM - 10:00 PM</div>';
        html += '<div class="time-slot" data-time="10:00 PM - 11:30 PM">10:00 PM - 11:30 PM</div>';
        html += '</div>';
      } else {
        html = '<div class="time-slots-header">Available Times</div>';
        html += '<div class="time-slots-list">';
        html += '<div class="time-slot" data-time="10:00 AM - 11:30 AM">10:00 AM - 11:30 AM</div>';
        html += '<div class="time-slot" data-time="11:30 AM - 1:00 PM">11:30 AM - 1:00 PM</div>';
        html += '<div class="time-slot" data-time="1:00 PM - 2:30 PM">1:00 PM - 2:30 PM</div>';
        html += '<div class="time-slot" data-time="2:30 PM - 4:00 PM">2:30 PM - 4:00 PM</div>';
        html += '<div class="time-slot" data-time="4:00 PM - 5:30 PM">4:00 PM - 5:30 PM</div>';
        html += '<div class="time-slot" data-time="5:30 PM - 7:00 PM">5:30 PM - 7:00 PM</div>';
        html += '<div class="time-slot" data-time="7:00 PM - 8:30 PM">7:00 PM - 8:30 PM</div>';
        html += '<div class="time-slot" data-time="8:30 PM - 10:00 PM">8:30 PM - 10:00 PM</div>';
        html += '<div class="time-slot" data-time="10:00 PM - 11:30 PM">10:00 PM - 11:30 PM</div>';
        html += '</div>';
      }
      timeContent.innerHTML = html;

      // Make time slots selectable
      timeContent.querySelectorAll('.time-slot:not(.booked)').forEach(function(slot) {
        slot.addEventListener('click', function() {
          timeContent.querySelectorAll('.time-slot').forEach(function(s) { s.classList.remove('selected'); });
          this.classList.add('selected');
          selectedSlot = this.getAttribute('data-time');
        });
      });
    }, 1200);
  }

  function render() {
    title.textContent = monthNames[currentMonth] + ', ' + currentYear;

    let html = '';
    dayNames.forEach(function(d) { html += '<div class="day-name">' + d + '</div>'; });

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      html += '<div class="day empty"></div>';
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentYear, currentMonth, d);
      const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const isDisabledDay = opts.disabledDays.includes(date.getDay());
      const isToday = d === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
      const isSelected = selectedDate && d === selectedDate.getDate() && currentMonth === selectedDate.getMonth() && currentYear === selectedDate.getFullYear();
      const dayKey = currentYear + '-' + currentMonth + '-' + d;
      const isBusy = busyDays[dayKey];
      const isLimited = limitedDays[dayKey];

      let cls = 'day';
      if (isToday) cls += ' today';
      if (isSelected) cls += ' selected';
      if (isPast || isDisabledDay) cls += ' disabled';
      if (isBusy) cls += ' busy';
      if (isLimited) cls += ' limited';

      let label = d;
      if (isBusy && !isPast) label = d + '<span class="day-dot busy-dot"></span>';
      else if (isLimited && !isPast) label = d + '<span class="day-dot limited-dot"></span>';

      html += '<div class="' + cls + '" data-day="' + d + '">' + label + '</div>';
    }

    grid.innerHTML = html;

    grid.querySelectorAll('.day:not(.disabled):not(.empty)').forEach(function(el) {
      el.addEventListener('click', function() {
        const day = parseInt(this.dataset.day);
        const dayKey = currentYear + '-' + currentMonth + '-' + day;
        if (busyDays[dayKey]) {
          sdShowToast('This day is fully booked. Please select another date.');
          return;
        }
        selectedDate = new Date(currentYear, currentMonth, day);
        const formatted = currentYear + '-' + String(currentMonth + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
        input.value = formatted;
        render();
        showTimeSlots(selectedDate);
        if (opts.onSelect) opts.onSelect(selectedDate);
      });
    });
  }

  prevBtn.addEventListener('click', function() {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    render();
    timeArea.style.display = 'none';
  });

  nextBtn.addEventListener('click', function() {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    render();
    timeArea.style.display = 'none';
  });

  render();
  return {
    getSelected: function() { return selectedDate; },
    getSelectedTime: function() { return selectedSlot; }
  };
}
