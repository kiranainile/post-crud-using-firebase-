const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const contentControl = document.getElementById('content');
const userIdControl = document.getElementById('userId');
const spinner = document.getElementById('spinner');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const postContainer = document.getElementById('postContainer');

const BASE_URL = `https://crud-14628-default-rtdb.firebaseio.com`;
const POSTS_URL = `${BASE_URL}/posts.json`;

let postsArr = [];

// spinner add kiya yha matlab start kiya
function toggleSpinner(flag) {
    spinner.classList.toggle('d-none', !flag);
}


// alert ka popup show kiya
function snackbar(msg, icon = 'success') {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2000
    });
}

// // UI create ho rhe edhar
function createPostCards(arr) {
    let result = '';

    arr.reverse().forEach(post => {
        result += `
        <div class="col-md-4 mb-4" id="${post.id}">
            <div class="card h-100">
                <div class="card-header">
                    <h3>${post.title}</h3>
                </div>
                <div class="card-body">
                    <p>${post.content}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-primary">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-danger">Delete</button>
                </div>
            </div>
        </div>`;
    });

    postContainer.innerHTML = result;
}

// API call kar rhe edhar
function makeApiCall(url, method, body = null) {
    toggleSpinner(true);

    return fetch(url, {
        method: method,
        body: body ? JSON.stringify(body) : null,
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(res => res.json())
        .finally(() => toggleSpinner(false));
}


// GET data kiya

makeApiCall(POSTS_URL,"GET")
    .then(data=>{
        postsArr=[];
        for (const key in data){
            postsArr.push({...data[key], id:key});

        }
        createPostCards(postsArr);
    })
    .catch(err => snackbar(err,"error"));

// CREATE crads 

function onPostSubmit(e) {
    e.preventDefault();

    let newPost = {
        title: titleControl.value,
        content: contentControl.value,
        userId: userIdControl.value
    };

    makeApiCall(POSTS_URL, "POST", newPost)
        .then(res => {
            postForm.reset();   // sare input fileds mt hone ke bad reset kiya

            let col = document.createElement('div');
            col.className = "col-md-4 mb-4";
            col.id = res.name;

            col.innerHTML = `
            <div class="card h-100">
                <div class="card-header">
                    <h3>${newPost.title}</h3>
                </div>
                <div class="card-body">
                    <p>${newPost.content}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-primary">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-danger">Delete</button>
                </div>
            </div>`;

            postContainer.prepend(col);   // ui pe show kiya edhar 

            snackbar("Post Added Successfully");
        })
        .catch(err => snackbar(err, 'error'));
}

// EDIT ki functionality haii edhar
function onEdit(ele) {
    let id = ele.closest('.col-md-4').id;
    localStorage.setItem('EDIT_ID', id);

    let url = `${BASE_URL}/posts/${id}.json`;

    makeApiCall(url, "GET")
        .then(res => {
            titleControl.value = res.title;
            contentControl.value = res.content;
            userIdControl.value = res.userId;

            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');
        });
}

// UPDATE ki functionality 
function onPostUpdate() {
    let id = localStorage.getItem('EDIT_ID');

    let updatedObj = {
        title: titleControl.value,
        content: contentControl.value,
        userId: userIdControl.value
    };

    let url = `${BASE_URL}/posts/${id}.json`;

    makeApiCall(url, "PATCH", updatedObj)
        .then(res => {
            postForm.reset();

            let col = document.getElementById(id);
            col.querySelector('h3').innerText = res.title;
            col.querySelector('p').innerText = res.content;

            updatePostBtn.classList.add('d-none');
            addPostBtn.classList.remove('d-none');

            snackbar("Post Updated Successfully");
        });
}

// DELETE ki functionality
function onRemove(ele) {
    let id = ele.closest('.col-md-4').id;

    Swal.fire({
        title: "Are you sure?",
        showCancelButton: true,
        confirmButtonText: "Delete"
    }).then(result => {
        if (result.isConfirmed) {
            let url = `${BASE_URL}/posts/${id}.json`;

            makeApiCall(url, "DELETE")
                .then(() => {
                    ele.closest('.col-md-4').remove();
                    snackbar("Deleted Successfully");
                });
        }
    });
}

postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click', onPostUpdate);