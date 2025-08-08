const form = document.getElementById('filterForm');
const container = document.getElementById('recordsAccordion');

async function fetchData() {
  const date = document.getElementById('filterDate').value;
  const plate = document.getElementById('filterPlate').value.trim();
  const part = document.getElementById('filterPart').value.trim();

  let query = supabase.from('repair_cases').select('*').order('created_at', { ascending: false });

  if (date) query = query.eq('date', date);
  if (plate) query = query.ilike('license_plate', `%${plate}%`);
  if (part) query = query.ilike('parts', `%${part}%`);

  const { data, error } = await query;

  container.innerHTML = '';

  if (error) {
    console.error('加载失败', error);
    container.innerHTML = '<p class="text-danger">加载数据失败</p>';
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = '<p class="text-muted">无符合条件的数据</p>';
    return;
  }

  data.forEach((item, index) => {
    const photoImages = (item.photos || []).map(base64 =>
      `<img src="${base64}" class="preview-img">`
    ).join('');

    const card = `
      <div class="accordion-item">
        <h2 class="accordion-header" id="heading${index}">
          <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse"
            data-bs-target="#collapse${index}" aria-expanded="false" aria-controls="collapse${index}">
            ${item.case_id || '(无编号)'} - ${item.date} - ${item.created_by || '未指定'}
          </button>
        </h2>
        <div id="collapse${index}" class="accordion-collapse collapse" aria-labelledby="heading${index}"
          data-bs-parent="#recordsAccordion">
          <div class="accordion-body">
            <p><strong>VIN:</strong> ${item.vin}</p>
            <p><strong>车号:</strong> ${item.license_plate}</p>
            <p><strong>问题:</strong> ${item.issue}</p>
            <p><strong>报价:</strong> ${item.quote || '无'}</p>
            <p><strong>零配件:</strong> ${item.parts}</p>
            <p><strong>描述:</strong> ${item.description}</p>
            <p><strong>提交人:</strong> ${item.created_by}</p>
            <p><strong>照片:</strong><br>${photoImages || '无'}</p>
          </div>
        </div>
      </div>`;
    container.insertAdjacentHTML('beforeend', card);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  fetchData();
});

fetchData();