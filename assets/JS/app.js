let cl = console.log;

const spinner = document.getElementById('spinner')
const recipeContainer = document.getElementById('recipeContainer')

const recipeForm = document.getElementById('recipeForm')
const namecontrol = document.getElementById('name')
const cuisine = document.getElementById('cuisine')
const difficulty = document.getElementById('difficulty')
const calories = document.getElementById('calories')
const image = document.getElementById('image')
const ingredients = document.getElementById('ingredients')
const instructions = document.getElementById('instructions')
const btnsubmit = document.getElementById('btnsubmit')
const btnupdate = document.getElementById('btnupdate')

function spinnertoggle() {
    spinner.classList.toggle('d-none')
}

function snakbar(msg, icon) {
    Swal.fire({
        text: msg,
        icon: icon,
        timer: 2500
    });
}

function makeapicall(api_url, method_name, msgbody) {
    msgbody = msgbody ? JSON.stringify(msgbody) : null;

    spinnertoggle()
    return fetch(api_url, {
        method: method_name,
        body: msgbody,
        headers: {
            "Content-Type": "application/json",
            auth: 'token form ls'
        }
    })
        .then((resobj) => {
            return resobj.json().then((res) => {
                if (!resobj.ok) {
                    let err = resobj.statusText || res.error || 'something went wrong...'
                    throw new Error(err)

                }
                return res
            })
        }).finally(() => {
            spinnertoggle()
        })
}


let base_url = `https://dummyjson.com`
let recipe_url = `${base_url}/recipes`

//read
makeapicall(recipe_url, 'GET')
    .then((data) => {
        createcards(data.recipes)
    })
    .catch((err) => {
        cl(err)
    })

function createcards(arr) {
    let result = ``
    for (let i = arr.length - 1; i >= 0; i--) {
        result += `
            <div class="col-md-4 mt-4" id = "${arr[i].id}">
                <div class="card">
                    <div class="card-header">
                        <img src="${arr[i].image}" class="card-img-top">
                    </div>
                    <div class="card-body">
                        <h5>${arr[i].name}</h5>
                        <p><b>Cuisine:</b> ${arr[i].cuisine}</p>
                        <p><b>Difficulty:</b> ${arr[i].difficulty}</p>
                        <p><b>Calories:</b> ${arr[i].caloriesPerServing}</p>

                        <div class="card-footer d-flex justify-content-between">
                            <button onclick = "onEdit(this)" class="btn btn-warning btn-sm" onclick="editRecipe()">
                            Edit
                        </button>
                        <button onclick = "onRemove(this)" class="btn btn-danger btn-sm" onclick="deleteRecipe()">
                            Delete
                        </button>
                        </div>
                    </div>
                </div>
            </div>
        `
    }

    recipeContainer.innerHTML = result;
}

//create
function onsubmitform(eve) {
    eve.preventDefault()

    let obj = {
        name: namecontrol.value,
        ingredients: [
            ingredients.value
        ],
        instructions: [
            instructions.value
        ],
        prepTimeMinutes: 20,
        cookTimeMinutes: 15,
        servings: 4,
        difficulty: difficulty.value,
        cuisine: cuisine.value,
        caloriesPerServing: calories.value,
        tags: [
            "Pizza",
            "Italian"
        ],
        userId: 166,
        image: image.value,
        rating: 4.6,
        reviewCount: 98,
        mealType: [
            "Dinner"
        ]
    }

    let post_url = `${recipe_url}/add`
    makeapicall(post_url, 'POST', obj)
        .then((data) => {
            recipeForm.reset()
            let card = document.createElement('div')
            card.id = data.id
            card.className = `col-md-4 mt-4`
            card.innerHTML = `
                <div class="card">
                    <div class="card-header">
                        <img src="${data.image}" class="card-img-top">
                    </div>
                    <div class="card-body">
                        <h5>${data.name}</h5>
                        <p><b>Cuisine:</b> ${data.cuisine}</p>
                        <p><b>Difficulty:</b> ${data.difficulty}</p>
                        <p><b>Calories:</b> ${data.caloriesPerServing}</p>

                        <div class="card-footer d-flex justify-content-between">
                            <button onclick = "onEdit(this)" class="btn btn-warning btn-sm" onclick="editRecipe()">
                            Edit
                        </button>
                        <button onclick = "onRemove(this)" class="btn btn-danger btn-sm" onclick="deleteRecipe()">
                            Delete
                        </button>
                        </div>
                    </div>
                </div>
            `
            recipeContainer.prepend(card)
            snakbar(`The recipe with name ${data.name} is added successfully...`, 'success')
        })
        .catch((err) => {
            cl(err)
            snakbar(`something went wrong...`, 'error')
        })
}

// remove
function onRemove(eve) {
    let remove_id = eve.closest('.col-md-4').id
    Swal.fire({
        title: "Do you want to Remove this recipee...",
        showCancelButton: true,
        confirmButtonText: "Remove",
    }).then((result) => {
        if (result.isConfirmed) {
            let remove_url = `${recipe_url}/${remove_id}`
            makeapicall(remove_url, 'DELETE')
                .then((data) => {

                    let card = eve.closest('.col-md-4')
                    card.remove()
                    snakbar(`The recipe with name ${data.name} is remove successfully...`, 'success')
                })
                .catch((err) => {
                    cl(err)
                    snakbar(`something went wrong...`, 'error')
                })
        }
    });
}

//edit
function onEdit(eve) {
    let edit_id = eve.closest('.col-md-4').id
    localStorage.setItem('edit_id', edit_id)
    let edit_url = `${recipe_url}/${edit_id}`

    makeapicall(edit_url, 'GET')
        .then((data) => {
            namecontrol.value = data.name
            cuisine.value = data.cuisine
            difficulty.value = data.difficulty
            calories.value = data.caloriesPerServing
            image.value = data.image
            ingredients.value = data.ingredients
            instructions.value = data.instructions

            btnsubmit.classList.add('d-none')
            btnupdate.classList.remove('d-none')
        })
        .catch((err) => {
            cl(err)
        })
}

//update
function onupdateform(eve) {
    let update_id = localStorage.getItem('edit_id')
    localStorage.removeItem('edit_id')

    let updated_obj = {
        name: namecontrol.value,
        ingredients: [
            ingredients.value
        ],
        instructions: [
            instructions.value
        ],
        prepTimeMinutes: 20,
        cookTimeMinutes: 15,
        servings: 4,
        difficulty: difficulty.value,
        cuisine: cuisine.value,
        caloriesPerServing: calories.value,
        tags: [
            "Pizza",
            "Italian"
        ],
        userId: 166,
        image: image.value,
        rating: 4.6,
        reviewCount: 98,
        mealType: [
            "Dinner"
        ]
    }
    let update_url = `${recipe_url}/${update_id}`
    makeapicall(update_url, 'PATCH', updated_obj)
        .then((data) => {
            recipeForm.reset()
            let card = document.getElementById(data.id)
            card.innerHTML = `
                <div class="card">
                    <div class="card-header">
                        <img src="${data.image}" class="card-img-top">
                    </div>
                    <div class="card-body">
                        <h5>${data.name}</h5>
                        <p><b>Cuisine:</b> ${data.cuisine}</p>
                        <p><b>Difficulty:</b> ${data.difficulty}</p>
                        <p><b>Calories:</b> ${data.caloriesPerServing}</p>

                        <div class="card-footer d-flex justify-content-between">
                            <button onclick = "onEdit(this)" class="btn btn-warning btn-sm" onclick="editRecipe()">
                            Edit
                        </button>
                        <button onclick = "onRemove(this)" class="btn btn-danger btn-sm" onclick="deleteRecipe()">
                            Delete
                        </button>
                        </div>
                    </div>
                </div>
            `

            btnsubmit.classList.remove('d-none')
            btnupdate.classList.add('d-none')

            snakbar(`The recipe with name ${data.name} is updated successfully...`, 'success')
        })
        .catch((err) => {
            cl(err)
            snakbar(`something went wrong...`, 'error')
        })
}




recipeForm.addEventListener('submit', onsubmitform)
btnupdate.addEventListener('click', onupdateform)
