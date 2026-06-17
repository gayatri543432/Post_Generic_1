const cl=console.log;

const postForm=document.getElementById('postForm')
const titleControl=document.getElementById('title')
const bodyControl=document.getElementById('body')
const userIdControl=document.getElementById('userId')
const addBtn=document.getElementById('addBtn')
const updateBtn=document.getElementById('updateBtn')
const postContainer=document.getElementById('postContainer')
const spinner=document.getElementById('spinner')

let postArr=[]

let BASE_URL='https://jsonplaceholder.typicode.com'
let POST_URL=`${BASE_URL}/posts`

function snackBar(msg,i){
    Swal.fire({
        title:msg,
        icon:i,
        timer:3000
    })
}

function tootips(){
   
  $('[data-toggle="tooltip"]').tooltip()

}

function makeApiCall(method,api_url,body=null,successcb,errorcb){
    spinner.classList.remove('d-none')
    body=body?JSON.stringify(body):null

    let xhr=new XMLHttpRequest()

    xhr.open(method,api_url)

    xhr.setRequestHeader(
        'Content-Type',
        'application/json; charset=UTF-8'
    );

    xhr.send(body)

    xhr.onload=function(){
        if(xhr.status>=200 && xhr.status<=299){
            let res=JSON.parse(xhr.response)
            if(method==='GET' && Array.isArray(res)){
                successcb(res.reverse())
            }else if(method==='GET'){
                successcb(res)
            }
            else if(method==='POST'){
                let obj={...JSON.parse(body),id:res.id}
                successcb(obj)
            }else if(method==='PATCH'  ||  method==='PUT'){
            
                successcb(res);
            }
            else {
                successcb()
            }
        }else{
            errorcb(xhr)
        }
        spinner.classList.add('d-none')
    }
    xhr.onerror=function(){
        spinner.classList.add('d-none')
        errorcb(xhr)
    }
    
}
//get
makeApiCall('GET',POST_URL,null,createPostCard,snackBar)

function createPostCard(arr){
    let res='';
    arr.forEach((p)=>{
        res +=`<div class="col-md-3 mb-5" id="${p.id}">
                <div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${p.title}">
                        <h3>${p.title}</h3>
                    </div>
                    <div class="card-body">
                        
                        <p>${p.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-outline-primary"
                        onclick="onEdit(this)"
                        data-toggle="tooltip" data-placement="top" title="Edit Post">
                            Edit
                        </button>
                         <button class="btn btn-outline-danger"
                         onclick="onDelete(this)"
                         data-toggle="tooltip" data-placement="top" title="Delete Post">
                            Delete
                        </button>
                    </div>
                </div>
            </div>`
    })
    postContainer.innerHTML=res
    tootips()
}

function onSubmitPost(eve){
    eve.preventDefault()
    let New_post={
        title:titleControl.value,
        body:bodyControl.value,
        userId:userIdControl.value
    }
    makeApiCall('POST',POST_URL,New_post,createSingleCard,snackBar)
}
function createSingleCard(res){
    let card=document.createElement('div')
    card.className='col-md-3 mb-5';
    card.id=res.id;
    card.innerHTML= `<div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${res.title}">
                        <h3>${res.title}</h3>
                    </div>
                    <div class="card-body">
                        
                        <p>${res.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn btn-outline-primary"
                        onclick="onEdit(this)"
                        data-toggle="tooltip" data-placement="top" title="Edit Post">
                            Edit
                        </button>
                         <button class="btn btn-outline-danger"
                         onclick="onDelete(this)"
                         data-toggle="tooltip" data-placement="top" title="Delete Post">
                            Delete
                        </button>
                    </div>
                </div>`

        postContainer.prepend(card)
        postForm.reset()
        tootips()
        snackBar(`The Post with ID ${res.id} is Created..`,'success')
}

function onDelete(ele){
    let REMOVE_ID= ele.closest('.col-md-3').id
    localStorage.setItem('REMOVE_ID',REMOVE_ID)
    let DELETE_URL=`${BASE_URL}/posts/${REMOVE_ID}`
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {
         makeApiCall('DELETE',DELETE_URL,null,removeCallBack,snackBar)
  }
});
   
}
function removeCallBack(){
    let Remove_Id=localStorage.getItem('REMOVE_ID')
    document.getElementById(Remove_Id).remove()
}

function onEdit(ele){
    let EDIT_ID=ele.closest('.col-md-3').id
    localStorage.setItem('EDIT_ID',EDIT_ID)
    let EDIT_URL=`${BASE_URL}/posts/${EDIT_ID}`
    
    makeApiCall('GET',EDIT_URL,null,editCallBack,snackBar)
}

function editCallBack(res){
    titleControl.value=res.title;
    bodyControl.value=res.body;
    userIdControl.value=res.userId;

    postForm.scrollIntoView({
        behavior:'smooth',
        block:'center'
    })
    addBtn.classList.add('d-none')
    updateBtn.classList.remove('d-none')

}

function onUpdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID');
    let UPDATE_URL=`${BASE_URL}/posts/${UPDATE_ID}`
    let UPDATE_OBJ={
         title:titleControl.value,
        body:bodyControl.value,
        userId:userIdControl.value
    }

    makeApiCall('PATCH',UPDATE_URL,UPDATE_OBJ,updateCallBack,snackBar)
}

function updateCallBack(res){
    let col = document.getElementById(res.id);
    col.querySelector('.card-header h3').innerText=res.title
    col.querySelector('.card-body p').innerText=res.body

    let header = col.querySelector('.card-header');

    $(header).tooltip('dispose');

    header.setAttribute('title', res.title);

    $(header).tooltip(); 

    col.classList.add('bg')
    col.scrollIntoView({
        behavior:'smooth',
        block:'center'
    })
    setTimeout(() => {
        col.classList.remove('bg')
        
    }, 3000);
    postForm.reset()
    addBtn.classList.remove('d-none')
    updateBtn.classList.add('d-none')

    snackBar(`The Post with Id ${res.id} is updated Successfully`,'success')

}
postForm.addEventListener('submit',onSubmitPost)
updateBtn.addEventListener('click',onUpdate)