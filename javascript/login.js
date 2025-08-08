

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorBox = document.getElementById('errorBox');
    errorBox.textContent = '';

    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('username', username)
            .eq('password', password);

        if (error) {
            console.error('Supabase error:', error);
            errorBox.textContent = 'Supabase query error.';
            return;
        }

        if (!data || data.length === 0) {
            errorBox.textContent = 'Invalid username or password.';
            return;
        }

        const user = data[0];
        localStorage.setItem('user', JSON.stringify(user));
        if (user.role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'repair.html';
        }

    } catch (err) {
        console.error('Unexpected error:', err);
        errorBox.textContent = 'Unexpected error occurred.';
    }
});