const variableSelect = document.getElementById("variable");
const equationInput = document.getElementById("equation-input");
const solveButton = document.getElementById("solve-button");
const result = document.getElementById("result");

const EPS = 1e-10;

// Membuat input persamaan
function createInput() {
    const jumlahVariabel = parseInt(variableSelect.value);
    const namaVariabel = ["x", "y", "z"];

    equationInput.innerHTML = "";

    for (let i = 0; i < jumlahVariabel; i++) {
        let persamaan = "";

        for (let j = 0; j < jumlahVariabel; j++) {
            persamaan += `
                <input type="number" class="coefficient"
                    placeholder="${namaVariabel[j]}" value="1">
                <span>${namaVariabel[j]}</span>
            `;

            if (j < jumlahVariabel - 1) {
                persamaan += " + ";
            }
        }

        persamaan += `
            =
            <input type="number" class="constant"
                placeholder="Hasil" value="1">
        `;

        equationInput.innerHTML += `
            <div class="equation">${persamaan}</div>
        `;
    }

    result.innerHTML = "";
}

// Mengambil data persamaan
function getEquationData() {
    const jumlahVariabel = parseInt(variableSelect.value);
    const matrix = [];
    const constants = [];

    const equations = document.querySelectorAll(".equation");

    equations.forEach((equation) => {
        const inputs = equation.querySelectorAll(".coefficient");
        const row = [];

        inputs.forEach((input) => {
            row.push(Number(input.value));
        });

        matrix.push(row);

        const constant = equation.querySelector(".constant");
        constants.push(Number(constant.value));
    });

    return {
        jumlahVariabel,
        matrix,
        constants
    };
}

// Format angka
function formatNumber(number) {
    if (Math.abs(number) < EPS) number = 0;
    return Number(number.toFixed(4)).toString();
}

// Membuat tampilan matriks
function matrixHTML(matrix) {
    return `
        <table class="matrix-table">
            ${matrix.map(row => `
                <tr>
                    ${row.map(value => `
                        <td>${formatNumber(value)}</td>
                    `).join("")}
                </tr>
            `).join("")}
        </table>
    `;
}

// Menukar baris matriks
function swapRows(matrix, row1, row2) {
    [matrix[row1], matrix[row2]] =
        [matrix[row2], matrix[row1]];
}

// Membuat matriks augmented
function makeAugmented(matrix, constants) {
    return matrix.map((row, i) => [...row, constants[i]]);
}

// Eliminasi Gauss
function forwardElimination(matrix, constants) {
    const n = matrix.length;
    const a = makeAugmented(matrix, constants);
    const steps = [];

    steps.push("Matriks augmented awal:");
    steps.push(matrixHTML(a));

    for (let col = 0; col < n; col++) {
        let pivot = col;

        for (let row = col + 1; row < n; row++) {
            if (Math.abs(a[row][col]) >
                Math.abs(a[pivot][col])) {
                pivot = row;
            }
        }

        if (Math.abs(a[pivot][col]) < EPS) {
            continue;
        }

        if (pivot !== col) {
            swapRows(a, pivot, col);
            steps.push(`Tukar baris ${pivot + 1} dan ${col + 1}:`);
            steps.push(matrixHTML(a));
        }

        for (let row = col + 1; row < n; row++) {
            const factor = a[row][col] / a[col][col];

            if (Math.abs(factor) < EPS) continue;

            for (let j = col; j <= n; j++) {
                a[row][j] -= factor * a[col][j];
            }

            steps.push(
                `Baris ${row + 1} dikurangi ${formatNumber(factor)} kali baris ${col + 1}:`
            );
            steps.push(matrixHTML(a));
        }
    }

    // Mengecek sistem tidak konsisten
    for (let i = 0; i < n; i++) {
        let semuaNol = true;

        for (let j = 0; j < n; j++) {
            if (Math.abs(a[i][j]) >= EPS) {
                semuaNol = false;
                break;
            }
        }

        if (semuaNol && Math.abs(a[i][n]) >= EPS) {
            return {
                error: "Sistem tidak memiliki solusi.",
                steps
            };
        }
    }

    // Mengecek solusi tunggal
    for (let i = 0; i < n; i++) {
        if (Math.abs(a[i][i]) < EPS) {
            return {
                error: "Sistem memiliki banyak solusi.",
                steps
            };
        }
    }

    return { a, steps };
}

// Substitusi balik
function backSubstitution(a, steps) {
    const n = a.length;
    const solution = Array(n).fill(0);

    for (let i = n - 1; i >= 0; i--) {
        let value = a[i][n];

        for (let j = i + 1; j < n; j++) {
            value -= a[i][j] * solution[j];
        }

        solution[i] = value / a[i][i];

        steps.push(
            `Menghitung variabel ke-${i + 1}: ${formatNumber(solution[i])}`
        );
    }

    return solution;
}

// Metode Gauss
function solveByGauss(matrix, constants) {
    const result = forwardElimination(matrix, constants);

    if (result.error) return result;

    result.steps.push(
        "Matriks telah berbentuk segitiga atas. Lanjutkan dengan substitusi balik."
    );

    const solution = backSubstitution(result.a, result.steps);

    return { solution, steps: result.steps };
}

// Metode Gauss-Jordan
function solveByGaussJordan(matrix, constants) {
    const n = matrix.length;
    const a = makeAugmented(matrix, constants);
    const steps = [];

    steps.push("Matriks augmented awal:");
    steps.push(matrixHTML(a));

    for (let col = 0; col < n; col++) {
        let pivot = col;

        for (let row = col + 1; row < n; row++) {
            if (Math.abs(a[row][col]) >
                Math.abs(a[pivot][col])) {
                pivot = row;
            }
        }

        if (Math.abs(a[pivot][col]) < EPS) continue;

        if (pivot !== col) {
            swapRows(a, pivot, col);
            steps.push("Menukar baris:");
            steps.push(matrixHTML(a));
        }

        const pivotValue = a[col][col];

        for (let j = 0; j <= n; j++) {
            a[col][j] /= pivotValue;
        }

        steps.push(`Membuat pivot menjadi 1:`);
        steps.push(matrixHTML(a));

        for (let row = 0; row < n; row++) {
            if (row === col) continue;

            const factor = a[row][col];

            for (let j = 0; j <= n; j++) {
                a[row][j] -= factor * a[col][j];
            }

            steps.push(`Menghilangkan elemen pada kolom ${col + 1}:`);
            steps.push(matrixHTML(a));
        }
    }

    for (let i = 0; i < n; i++) {
        const zeroRow = a[i].slice(0, n)
            .every(value => Math.abs(value) < EPS);

        if (zeroRow && Math.abs(a[i][n]) >= EPS) {
            return {
                error: "Sistem tidak memiliki solusi.",
                steps
            };
        }

        if (zeroRow) {
            return {
                error: "Sistem memiliki banyak solusi.",
                steps
            };
        }
    }

    return {
        solution: a.map(row => row[n]),
        steps
    };
}


// Menampilkan hasil
function displayResult(solved, jumlahVariabel) {
    if (solved.error) {
        result.innerHTML = `
            <h3>${solved.error}</h3>
            ${showSteps(solved.steps)}
        `;
        return;
    }

    const namaVariabel = ["x", "y", "z"];

    let answerHTML = "";

    solved.solution.forEach((value, i) => {
        answerHTML += `
            <h2>${namaVariabel[i]} = ${formatNumber(value)}</h2>
        `;
    });

    result.innerHTML = `
        <h3>Hasil Penyelesaian</h3>

        <div class="answer">
            ${answerHTML}
        </div>

        <h3>Langkah Penyelesaian</h3>
        ${showSteps(solved.steps)}
    `;
}

// Menampilkan langkah
// Menampilkan langkah penyelesaian
function showSteps(steps) {
    if (!steps || steps.length === 0) return "";
    return `
        <div class="steps">
            ${steps.map((step, i) => `
                <div class="step">
                    <div class="step-number">${i + 1}</div>
                    <div class="step-content">
                        ${step}
                    </div>
                </div>
            `).join("")}
        </div>
    `;
}

// Tombol penyelesaian
solveButton.addEventListener("click", function() {
    const data = getEquationData();
    const method = document.getElementById("method").value;

    const matrix = data.matrix;
    const constants = data.constants;

    // Memeriksa input
    const allInputs = document.querySelectorAll(
        ".coefficient, .constant"
    );

    for (const input of allInputs) {
        if (input.value.trim() === "" ||
            !Number.isFinite(Number(input.value))) {
            result.innerHTML = "<h3>Semua input harus diisi dengan angka.</h3>";
            return;
        }
    }

    let solved;

    switch (method) {
        case "gauss":
            solved = solveByGauss(matrix, constants);
            break;

        case "gaussJordan":
            solved = solveByGaussJordan(matrix, constants);
            break;

        default:
            result.innerHTML = "<h3>Metode tidak dikenal.</h3>";
            return;
    }

    displayResult(solved, data.jumlahVariabel);
});

// Membuat ulang input ketika variabel berubah
variableSelect.addEventListener("change", createInput);

// Input pertama kali
createInput();


/* ===== APP NAVIGATION ===== */

const navButtons = document.querySelectorAll(".nav-button");
const pages = document.querySelectorAll(".page");

function openPage(pageName) {
    pages.forEach(page => {
        page.classList.remove("active");
    });

    navButtons.forEach(button => {
        button.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageName);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    const selectedButton = document.querySelector(
        `.nav-button[data-page="${pageName}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    window.scrollTo(0, 0);
}

navButtons.forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.page);
    });
});

document.querySelectorAll(".back-calculator").forEach(button => {
    button.addEventListener("click", () => {
        openPage("calculator");
    });
});

/* ===== METHOD INFORMATION ===== */

const methodInformation = {
    gauss: {
        name: "Gauss",
        description: "Mengubah matriks menjadi bentuk eselon baris."
    },
    gaussJordan: {
        name: "Gauss-Jordan",
        description: "Mengubah matriks menjadi bentuk eselon baris tereduksi."
    },
};

const methodSelect = document.getElementById("method");
const methodName = document.getElementById("method-name");
const methodDescription = document.getElementById("method-description");

function updateMethodInfo() {
    const info = methodInformation[methodSelect.value];

    if (info) {
        methodName.textContent = info.name;
        methodDescription.textContent = info.description;
    }
}

methodSelect.addEventListener("change", updateMethodInfo);

document.getElementById("method-link").addEventListener("click", () => {
    openPage("methods");
});

updateMethodInfo();

/* ===== EXAMPLE BUTTON ===== */

document.getElementById("example-button").addEventListener("click", () => {
    const variableCount = parseInt(
        document.getElementById("variable").value
    );

    const examples = {
        2: [2, 1, 5, 1, 3, 7],
        3: [2, 1, 1, 7, 1, 2, 1, 8, 1, 1, 2, 9]
    };

    const inputs = document.querySelectorAll("#equation-input input");
    const values = examples[variableCount];

    inputs.forEach((input, index) => {
        if (values[index] !== undefined) {
            input.value = values[index];
        }
    });

    document.getElementById("result").innerHTML = "";
});

/* ===== RESET BUTTON ===== */

document.getElementById("reset-button").addEventListener("click", () => {
    const inputs = document.querySelectorAll("#equation-input input");

    inputs.forEach(input => {
        input.value = "";
    });

    document.getElementById("result").innerHTML = "";
});
