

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
const fileInput = document.getElementById("photos");
fileInput.addEventListener("change", async () => {
    preview.innerHTML = "";
    photoBase64List = [];
    for (const file of fileInput.files) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target.result;
            photoBase64List.push(base64);
            const img = document.createElement("img");
            img.src = base64;
            img.style.maxWidth = "100px";
            img.style.maxHeight = "100px";
            img.style.marginRight = "10px";
            img.style.borderRadius = "6px";
            img.style.objectFit = "cover";
            preview.appendChild(img);
        };
        reader.readAsDataURL(file);
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusBox.innerHTML = '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div> 提交中...';

    const formData = {
        case_id: generateCaseId(),
        date: document.getElementById("date").value,
        vin: document.getElementById("vin").value,
        license_plate: document.getElementById("license_plate").value,
        issue: document.getElementById("issue").value,
        quote: parseFloat(document.getElementById("quote").value) || null,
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