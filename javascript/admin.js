// ===== admin.js （仅使用新四项报价）=====

// 已在页面全局初始化 window.supabase 的话，这里无需再创建客户端

const form = document.getElementById('filterForm');
const container = document.getElementById('recordsAccordion');

// 简易多语言获取（若未引入 i18n.js，也会退回到中文默认文案）
function t(key, fallback) {
  try {
    const lang = localStorage.getItem('lang') || 'zh';
    return (window.i18n && window.i18n[lang] && window.i18n[lang][key]) || fallback || key;
  } catch {
    return fallback || key;
  }
}

function fmtMoney(n) {
  if (n === null || n === undefined || isNaN(n)) return '-';
  return Number(n).toFixed(2);
}

async function fetchData() {
  const date = document.getElementById('filterDate').value;
  const plate = (document.getElementById('filterPlate').value || '').trim();
  const part = (document.getElementById('filterPart').value || '').trim();

  container.innerHTML = `<div class="text-center my-4 text-secondary">${t('loading', '加载中...')}</div>`;

  let query = supabase
    .from('repair_cases')
    .select('*')
    .order('created_at', { ascending: false });

  if (date) query = query.eq('date', date);
  if (plate) query = query.ilike('license_plate', `%${plate}%`);
  if (part) query = query.ilike('parts', `%${part}%`);

  const { data, error } = await query;

  container.innerHTML = '';

  if (error) {
    console.error('加载失败:', error);
    container.innerHTML = `<p class="text-danger">${t('load_fail', '加载数据失败')}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = `<p class="text-muted">${t('no_data', '无符合条件的数据')}</p>`;
    return;
  }

  data.forEach((item, index) => {
    const photoImages = (item.photos || []).map(src =>
      `<img src="${src}" class="preview-img" style="max-width:80px;max-height:80px;object-fit:cover;margin:5px;border-radius:6px">`
    ).join('');

    const quotesHtml = `
      <p><strong>${t('quote_parts', '零件报价')}:</strong> ${fmtMoney(item.quote_parts)}</p>
      <p><strong>${t('quote_labor', '工时报价')}:</strong> ${fmtMoney(item.quote_labor)}</p>
      <p><strong>${t('quote_other', '其他报价')}:</strong> ${fmtMoney(item.quote_other)}</p>
      <p><strong>${t('quote_total', '总报价')}:</strong> ${fmtMoney(item.quote_total)}</p>
    `;

    const card = `
      <div class="accordion-item">
        <h2 class="accordion-header" id="heading${index}">
          <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse"
                  data-bs-target="#collapse${index}" aria-expanded="false" aria-controls="collapse${index}">
            ${item.case_id || '(无编号)'} - ${item.date || ''} - ${item.created_by || '未指定'}
          </button>
        </h2>
        <div id="collapse${index}" class="accordion-collapse collapse" aria-labelledby="heading${index}"
             data-bs-parent="#recordsAccordion">
          <div class="accordion-body">
            <p><strong>VIN:</strong> ${item.vin || '-'}</p>
            <p><strong>${t('license_plate', '车号')}:</strong> ${item.license_plate || '-'}</p>
            <p><strong>${t('issue', '问题')}:</strong> ${item.issue || '-'}</p>

            ${quotesHtml}

            <p><strong>${t('parts', '零配件')}:</strong> ${item.parts || '-'}</p>
            <p><strong>${t('description', '描述')}:</strong> ${item.description || '-'}</p>
            <p><strong>${t('createdBy', '提交人')}:</strong> ${item.created_by || '-'}</p>
            <p><strong>${t('photos', '照片')}:</strong><br>${photoImages || t('no_data', '无符合条件的数据')}</p>
          </div>
        </div>
      </div>
    `;
    container.insertAdjacentHTML('beforeend', card);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  fetchData();
});

fetchData();