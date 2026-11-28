(function () {
  'use strict';
  var SLUG = 'cgpa-calculator';
  var GRADES = [['A+', 4.0], ['A', 4.0], ['A-', 3.7], ['B+', 3.3], ['B', 3.0], ['B-', 2.7], ['C+', 2.3], ['C', 2.0], ['C-', 1.7], ['D+', 1.3], ['D', 1.0], ['F', 0.0]];
  var rowsBox = TN.el(SLUG + '-rows');
  function gradeOptions() {
    return GRADES.map(function (g) { return '<option value="' + g[1] + '">' + g[0] + ' (' + g[1].toFixed(1) + ')</option>'; }).join('');
  }
  function addRow() {
    if (!rowsBox) return;
    var div = document.createElement('div');
    div.className = 'row cgpa-row';
    div.innerHTML = '<div class="field"><label>Course name <span class="hint">(optional)</span></label><input type="text" class="input cgpa-name" placeholder="Course"></div>' +
      '<div class="field"><label>Credit hours</label><input type="number" class="input cgpa-cr" min="0" step="0.5" value="3"></div>' +
      '<div class="field"><label>Grade</label><select class="select cgpa-gr">' + gradeOptions() + '</select></div>' +
      '<button class="btn btn-danger btn-sm cgpa-del" type="button" aria-label="Remove course">✕</button>';
    rowsBox.appendChild(div);
    div.querySelector('.cgpa-del').addEventListener('click', function () { div.remove(); calc(); });
    div.addEventListener('input', calc);
    div.addEventListener('change', calc);
    calc();
  }
  function calc() {
    var pts = 0, crs = 0;
    TN.qsa('.cgpa-row', rowsBox).forEach(function (row) {
      var cr = parseFloat(row.querySelector('.cgpa-cr').value) || 0;
      var gp = parseFloat(row.querySelector('.cgpa-gr').value) || 0;
      if (cr > 0) { pts += gp * cr; crs += cr; }
    });
    var gpa = crs > 0 ? pts / crs : 0;
    TN.el(SLUG + '-gpa').textContent = gpa.toFixed(2);
    TN.el(SLUG + '-credits').textContent = String(crs);
    var pc = parseFloat((TN.el(SLUG + '-prevcgpa') || {}).value);
    var pcr = parseFloat((TN.el(SLUG + '-prevcredits') || {}).value);
    var cumEl = TN.el(SLUG + '-cum');
    if (!isNaN(pc) && !isNaN(pcr) && pcr > 0 && crs > 0) {
      cumEl.textContent = ((pc * pcr + pts) / (pcr + crs)).toFixed(2);
    } else if (!isNaN(pc) && !isNaN(pcr) && pcr > 0 && crs === 0) {
      cumEl.textContent = pc.toFixed(2);
    } else {
      cumEl.textContent = '—';
    }
  }
  TN.on(SLUG + '-add', 'click', addRow);
  TN.on(SLUG + '-prevcgpa', 'input', calc);
  TN.on(SLUG + '-prevcredits', 'input', calc);
  addRow(); addRow(); addRow(); addRow();
})();