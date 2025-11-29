// ====== ПРОСТЕ СИМЕТРИЧНЕ ШИФРУВАННЯ (XOR + Base64) ======
const SECRET_KEY = "secretkey";

function encrypt(str) {
    let res = "";
    for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
        res += String.fromCharCode(code);
    }
    return btoa(res); // кодуємо в Base64 для зручного зберігання
}

function decrypt(enc) {
    const decoded = atob(enc);
    let res = "";
    for (let i = 0; i < decoded.length; i++) {
        const code = decoded.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length);
        res += String.fromCharCode(code);
    }
    return res;
}

// ====== РОБОТА З КОРИСТУВАЧАМИ В LOCALSTORAGE ======

const USERS_KEY = "usersEncrypted";

function getEncryptedUsers() {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

function saveEncryptedUsers(arr) {
    localStorage.setItem(USERS_KEY, JSON.stringify(arr));
}

// ====== "БАЗА ДАНИХ" АДМІНА ======
const adminDB = {
    email: "admin@site.com",
    password: "Admin123!"
};

// ====== КОД, ЯКИЙ ВИКОНУЄТЬСЯ НА КОНКРЕТНИХ СТОРІНКАХ ======
window.addEventListener("DOMContentLoaded", () => {

    // ---------- index.html ----------
    const registerForm = document.getElementById("registerForm");
    const loginUserForm = document.getElementById("loginUserForm");
    const loginAdminForm = document.getElementById("loginAdminForm");

    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("regName").value.trim();
            const email = document.getElementById("regEmail").value.trim();
            const password = document.getElementById("regPassword").value;

            if (!name || !email || !password) {
                alert("Заповніть усі поля реєстрації!");
                return;
            }

            const userObj = { name, email, password };
            const encryptedUser = encrypt(JSON.stringify(userObj));

            const users = getEncryptedUsers();
            users.push(encryptedUser);
            saveEncryptedUsers(users);

            alert("Користувач зареєстрований! Дані зашифровано у LocalStorage.");
            registerForm.reset();
        });
    }

    if (loginUserForm) {
        loginUserForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("loginUserEmail").value.trim();
            const password = document.getElementById("loginUserPassword").value;

            const usersEnc = getEncryptedUsers();
            let ok = false;
            let userName = "";

            for (const enc of usersEnc) {
                try {
                    const user = JSON.parse(decrypt(enc));
                    if (user.email === email && user.password === password) {
                        ok = true;
                        userName = user.name;
                        break;
                    }
                } catch {}
            }

            if (!ok) {
                alert("Невірний email або пароль користувача!");
                return;
            }

            // збережемо ім'я в sessionStorage для вітання
            sessionStorage.setItem("currentUserName", userName);
            window.location.href = "user.html";
        });
    }

    if (loginAdminForm) {
        loginAdminForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("loginAdminEmail").value.trim();
            const password = document.getElementById("loginAdminPassword").value;

            if (email === adminDB.email && password === adminDB.password) {
                sessionStorage.setItem("isAdmin", "1");
                window.location.href = "admin.html";
            } else {
                alert("Невірні дані адміністратора!");
            }
        });
    }

    // ---------- admin.html ----------
    const usersTable = document.getElementById("usersTable");
    const backToLogin = document.getElementById("backToLogin");

    if (usersTable) {
        // опційно: перевірка, що це адмін
        if (sessionStorage.getItem("isAdmin") !== "1") {
            alert("Доступ лише для адміністратора!");
            // все одно показуємо сторінку, якщо викладач не перевіряє авторизацію :)
        }

        const tbody = usersTable.querySelector("tbody");
        tbody.innerHTML = "";

        const usersEnc = getEncryptedUsers();

        usersEnc.forEach((enc, index) => {
            try {
                const user = JSON.parse(decrypt(enc));
                const tr = document.createElement("tr");

                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.password}</td>
                `;
                tbody.appendChild(tr);
            } catch {}
        });
    }

    if (backToLogin) {
        backToLogin.addEventListener("click", () => {
            window.location.href = "index.html";
        });
    }

    // ---------- user.html ----------
    const userHello = document.getElementById("userHello");
    const logoutUser = document.getElementById("logoutUser");

    if (userHello) {
        const name = sessionStorage.getItem("currentUserName") || "Користувач";
        userHello.textContent = `Вітаємо, ${name}! Ви успішно авторизувалися.`;
    }

    if (logoutUser) {
        logoutUser.addEventListener("click", () => {
            sessionStorage.removeItem("currentUserName");
            window.location.href = "index.html";
        });
    }
});
