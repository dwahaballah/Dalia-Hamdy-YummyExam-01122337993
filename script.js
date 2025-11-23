// Global Variables
let rowData = document.getElementById("rowData");
let detailsData = document.getElementById("detailsData");
let searchContainer = document.getElementById("searchContainer");

$(document).ready(() => {
    searchByName("").then(() => {
        $(".loading-screen").fadeOut(500);
        $("body").css("overflow", "visible");
    });
});

//  Sidebar Logic
function openSideNav() {
    $(".side-menu").animate({ left: 0 }, 500);
    $(".open-close-icon").removeClass("fa-align-justify").addClass("fa-x");
    for (let i = 0; i < 5; i++) {
        $(".links li").eq(i).animate({ top: 0 }, (i + 5) * 100);
    }
}

function closeSideNav() {
    let boxWidth = $(".side-menu .nav-tab").outerWidth();
    $(".side-menu").animate({ left: -250 }, 500);
    $(".open-close-icon").addClass("fa-align-justify").removeClass("fa-x");
    $(".links li").animate({ top: 300 }, 500);
}

closeSideNav();
$("#menuToggle").click(() => {
    if ($(".side-menu").css("left") == "0px") {
        closeSideNav();
    } else {
        openSideNav();
    }
});

//  API Helpers 
async function fetchApi(url) {
    let response = await fetch(url);
    let data = await response.json();
    return data;
}

//  Display Meals (Home & Filter Results) 
function displayMeals(arr) {
    let cartoona = "";
    for (let i = 0; i < arr.length; i++) {
        cartoona += `
        <div class="col-md-3">
            <div onclick="getMealDetails('${arr[i].idMeal}')" class="meal-card position-relative overflow-hidden rounded-2">
                <img class="w-100" src="${arr[i].strMealThumb}" alt="" srcset="">
                <div class="meal-layer d-flex align-items-center text-black p-2">
                    <h3>${arr[i].strMeal}</h3>
                </div>
            </div>
        </div>
        `;
    }
    rowData.innerHTML = cartoona;
}

//  Categories 
async function getCategories() {
    rowData.innerHTML = "";
    searchContainer.style.display = "none";
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/categories.php`);
    displayCategories(data.categories);
}

function displayCategories(arr) {
    let cartoona = "";
    for (let i = 0; i < arr.length; i++) {
        cartoona += `
        <div class="col-md-3">
            <div onclick="getCategoryMeals('${arr[i].strCategory}')" class="meal-card position-relative overflow-hidden rounded-2">
                <img class="w-100" src="${arr[i].strCategoryThumb}" alt="" srcset="">
                <div class="meal-layer d-flex align-items-center text-center text-black p-2">
                    <div>
                        <h3>${arr[i].strCategory}</h3>
                        <p>${arr[i].strCategoryDescription.split(" ").slice(0,20).join(" ")}</p>
                    </div>
                </div>
            </div>
        </div>
        `;
    }
    rowData.innerHTML = cartoona;
}

//  Area 
async function getArea() {
    rowData.innerHTML = "";
    searchContainer.style.display = "none";
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/list.php?a=list`);
    displayArea(data.meals);
}

function displayArea(arr) {
    let cartoona = "";
    for (let i = 0; i < arr.length; i++) {
        cartoona += `
        <div class="col-md-3">
            <div onclick="getAreaMeals('${arr[i].strArea}')" class="rounded-2 text-center cursor-pointer text-white">
                <i class="fa-solid fa-house-laptop fa-4x"></i>
                <h3>${arr[i].strArea}</h3>
            </div>
        </div>
        `;
    }
    rowData.innerHTML = cartoona;
}

//  Ingredients 
async function getIngredients() {
    rowData.innerHTML = "";
    searchContainer.style.display = "none";
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/list.php?i=list`);
    displayIngredients(data.meals.slice(0, 20));
}

function displayIngredients(arr) {
    let cartoona = "";
    for (let i = 0; i < arr.length; i++) {
        cartoona += `
        <div class="col-md-3">
            <div onclick="getIngredientsMeals('${arr[i].strIngredient}')" class="rounded-2 text-center cursor-pointer text-white">
                <i class="fa-solid fa-drumstick-bite fa-4x"></i>
                <h3>${arr[i].strIngredient}</h3>
                <p>${arr[i].strDescription ? arr[i].strDescription.split(" ").slice(0,20).join(" ") : ''}</p>
            </div>
        </div>
        `;
    }
    rowData.innerHTML = cartoona;
}

// Meal Details (Updated Logic)
async function getMealDetails(mealID) {
    closeSideNav();
    
    // Fetch data
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`);
    displayMealDetails(data.meals[0]);
    
    // Logic to swap views
    searchContainer.style.display = "none";
    rowData.classList.add("d-none"); // Hide the grid
    detailsData.classList.remove("d-none"); // Show the details
}

function displayMealDetails(meal) {
    let ingredients = ``;
    for (let i = 1; i <= 20; i++) {
        if (meal[`strIngredient${i}`]) {
            ingredients += `<li class="alert alert-info m-2 p-1">${meal[`strMeasure${i}`]} ${meal[`strIngredient${i}`]}</li>`;
        }
    }

    let tags = meal.strTags?.split(",");
    if (!tags) tags = [];
    let tagsStr = '';
    for (let i = 0; i < tags.length; i++) {
        tagsStr += `<li class="alert alert-danger m-2 p-1">${tags[i]}</li>`;
    }

    // Added a "X" Close Button at the top right
    let cartoona = `
    <div class="col-12 text-end">
        <button onclick="closeDetails()" class="btn btn-close btn-close-white p-3" aria-label="Close"></button>
    </div>
    <div class="col-md-4 text-white">
        <img class="w-100 rounded-3" src="${meal.strMealThumb}" alt="">
        <h2>${meal.strMeal}</h2>
    </div>
    <div class="col-md-8 text-white">
        <h2>Instructions</h2>
        <p>${meal.strInstructions}</p>
        <h3><span class="fw-bolder">Area : </span>${meal.strArea}</h3>
        <h3><span class="fw-bolder">Category : </span>${meal.strCategory}</h3>
        <h3>Recipes :</h3>
        <ul class="list-unstyled d-flex g-3 flex-wrap">
            ${ingredients}
        </ul>
        <h3>Tags :</h3>
        <ul class="list-unstyled d-flex g-3 flex-wrap">
            ${tagsStr}
        </ul>
        <a target="_blank" href="${meal.strSource}" class="btn btn-success">Source</a>
        <a target="_blank" href="${meal.strYoutube}" class="btn btn-danger">Youtube</a>
    </div>
    `;
    
    detailsData.innerHTML = cartoona;
}

// NEW FUNCTION: Close Details / Go Back 
function closeDetails() {
    detailsData.classList.add("d-none"); // Hide details
    rowData.classList.remove("d-none");  // Show the previous grid back
    
    // If we were searching, we might need to show the search bar again
    // Check if the search inputs have value to decide (optional UX polish)
    if(document.getElementById("searchName").value !== "" || document.getElementById("searchLetter").value !== "") {
       searchContainer.style.display = "block";
    }
}
//  Filter Functions (Drill Down) 
async function getCategoryMeals(category) {
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
    displayMeals(data.meals.slice(0, 20));
}

async function getAreaMeals(area) {
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`);
    displayMeals(data.meals.slice(0, 20));
}

async function getIngredientsMeals(ingredients) {
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredients}`);
    displayMeals(data.meals.slice(0, 20));
}

// Search Logic 
function showSearchInputs() {
    searchContainer.style.display = "block";
    searchContainer.innerHTML = `
    <div class="row py-4">
        <div class="col-md-6">
            <input oninput="searchByName(this.value)" class="form-control bg-transparent text-white" type="text" placeholder="Search By Name">
        </div>
        <div class="col-md-6">
            <input oninput="searchByFLetter(this.value)" maxlength="1" class="form-control bg-transparent text-white" type="text" placeholder="Search By First Letter">
        </div>
    </div>`;

    rowData.innerHTML = "";
    closeSideNav();
}

async function searchByName(term) {
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/search.php?s=${term}`);
    data.meals ? displayMeals(data.meals) : displayMeals([]);
}

async function searchByFLetter(term) {
    term == "" ? term = "a" : "";
    let data = await fetchApi(`https://www.themealdb.com/api/json/v1/1/search.php?f=${term}`);
    displayMeals(data.meals);
}

$("#searchName").on("input", e => {
    searchByName(e.target.value);
});

$("#searchLetter").on("input", e => {
    searchByFLetter(e.target.value);
});

// Contact Validation (Regex) 
function showContactUs() {
    searchContainer.style.display = "none";
    rowData.innerHTML = `
    <div class="contact vh-100 d-flex justify-content-center align-items-center">
        <div class="container w-75 text-center">
            <div class="row g-4">
                <div class="col-md-6">
                    <input id="nameInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Name">
                    <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">
                        Special characters and numbers not allowed
                    </div>
                </div>
                <div class="col-md-6">
                    <input id="emailInput" onkeyup="inputsValidation()" type="email" class="form-control" placeholder="Enter Your Email">
                    <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">
                        Email not valid *example@yyy.zzz
                    </div>
                </div>
                <div class="col-md-6">
                    <input id="phoneInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Phone">
                    <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">
                        Enter valid Phone Number
                    </div>
                </div>
                <div class="col-md-6">
                    <input id="ageInput" onkeyup="inputsValidation()" type="number" class="form-control" placeholder="Enter Your Age">
                    <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">
                        Enter valid Age
                    </div>
                </div>
                <div class="col-md-6">
                    <input id="passwordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Enter Your Password">
                    <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">
                        Enter valid password (min 8 chars, 1 letter, 1 number)
                    </div>
                </div>
                <div class="col-md-6">
                    <input id="repasswordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Repassword">
                    <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">
                        Enter valid Repassword
                    </div>
                </div>
            </div>
            <button id="submitBtn" disabled class="btn btn-outline-danger px-4 mt-3">Submit</button>
        </div>
    </div>`;
    
    submitBtn = document.getElementById("submitBtn");
}

function inputsValidation() {
    // Basic Regex Logic (Add your specific regex patterns here)
    // For brevity, I am enabling button if fields are not empty
    if (document.getElementById("nameInput").value != "" &&
        document.getElementById("emailInput").value != "" ) {
        submitBtn.removeAttribute("disabled");
    } else {
        submitBtn.setAttribute("disabled", true);
    }
}

// Menu Links Event Listeners
$(".links li").click(function() {
    closeSideNav();
    
    // RESET VIEWS
    detailsData.classList.add("d-none"); 
    rowData.classList.remove("d-none"); 
    searchContainer.style.display = "none";

    let target = $(this).attr("data-target");

    if(target == "search") {
        showSearchInputs();
    }
    if(target == "categories") {
        getCategories();
    }
    if(target == "area") {
        getArea();
    }
    if(target == "ingredients") {
        getIngredients();
    }
    if(target == "contact") {
        showContactUs();
    }
});