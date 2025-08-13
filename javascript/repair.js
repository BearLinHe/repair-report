

const user = JSON.parse(localStorage.getItem("user"));
document.getElementById("signature").value = user?.username || "";

const form = document.getElementById("repairForm");
const preview = document.getElementById("preview");
const statusBox = document.getElementById("submitStatus");
let photoBase64List = [];

// 生成唯一 case_id
function generateCaseId() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `CASE-${timestamp}-${random}`.toUpperCase();
}

// 预览和编码图片
// ====== 新增：相机/相册按钮与隐藏 input ======
const btnTakePhoto = document.getElementById('btnTakePhoto');
const btnChooseLibrary = document.getElementById('btnChooseLibrary');
const cameraInput = document.getElementById('cameraInput');
const galleryInput = document.getElementById('galleryInput');

// 点击“拍照”
btnTakePhoto.addEventListener('click', () => {
    cameraInput.click();
});

// 点击“相册”
btnChooseLibrary.addEventListener('click', () => {
    galleryInput.click();
});

// 处理两种来源的文件
cameraInput.addEventListener('change', () => handleFiles(cameraInput.files));
galleryInput.addEventListener('change', () => handleFiles(galleryInput.files));

// 通用处理函数：生成缩略图 + 转 base64 + 可删除
function handleFiles(fileList) {
    for (const file of fileList) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target.result;
            photoBase64List.push(base64);

            // 缩略图容器
            const wrapper = document.createElement('div');
            wrapper.style.position = 'relative';

            const img = document.createElement('img');
            img.src = base64;
            img.style.width = '96px';
            img.style.height = '96px';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '6px';
            img.style.border = '1px solid #e5e7eb';
            wrapper.appendChild(img);

            // 删除按钮
            const del = document.createElement('button');
            del.type = 'button';
            del.textContent = '×';
            del.style.position = 'absolute';
            del.style.top = '-6px';
            del.style.right = '-6px';
            del.style.width = '22px';
            del.style.height = '22px';
            del.style.lineHeight = '18px';
            del.style.borderRadius = '50%';
            del.style.border = 'none';
            del.style.background = '#dc3545';
            del.style.color = '#fff';
            del.style.cursor = 'pointer';
            del.addEventListener('click', () => {
                const idx = photoBase64List.indexOf(base64);
                if (idx > -1) photoBase64List.splice(idx, 1);
                wrapper.remove();
            });
            wrapper.appendChild(del);

            preview.appendChild(wrapper);
        };
        reader.readAsDataURL(file);
    }
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusBox.innerHTML = '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div> 提交中...';

    const formData = {
        case_id: generateCaseId(),
        date: document.getElementById("date").value,
        vin: document.getElementById("vin").value,
        license_plate: document.getElementById("license_plate").value,
        issue: document.getElementById("issue").value,
        // 新增四项报价
        quote_parts: parseFloat(partsInput.value) || null,
        quote_labor: parseFloat(laborInput.value) || null,
        quote_other: parseFloat(otherInput.value) || null,
        quote_total: parseFloat(totalInput.value) || null,
       
        parts: document.getElementById("parts").value,
        description: document.getElementById("description").value,
        signature: user?.username || "",
        created_by: user?.username || "",
        photos: photoBase64List,
    };

    const { data, error } = await supabase.from("repair_cases").insert([formData]);
    if (error) {
        statusBox.innerHTML = `<span class="text-danger">提交失败：${error.message}</span>`;
    } else {
        statusBox.innerHTML = '<span class="text-success">✅ 提交成功！</span>';
        form.reset();
        preview.innerHTML = "";
        photoBase64List = [];
    }
});

// 绑定报价输入与总价计算
const partsInput = document.getElementById("quote_parts");
const laborInput = document.getElementById("quote_labor");
const otherInput = document.getElementById("quote_other");
const totalInput = document.getElementById("quote_total");

function updateTotal() {
    const parts = parseFloat(partsInput.value) || 0;
    const labor = parseFloat(laborInput.value) || 0;
    const other = parseFloat(otherInput.value) || 0;
    totalInput.value = (parts + labor + other).toFixed(2);
}
[partsInput, laborInput, otherInput].forEach(el => el.addEventListener("input", updateTotal));