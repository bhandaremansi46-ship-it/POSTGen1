
const titlecontrol = document.getElementById('title')
const bodycontrol = document.getElementById('body')
const postform = document.getElementById('postform')
const userIdcontrol = document.getElementById('userId')
const addpostbtn = document.getElementById('addpostbtn')
const updatepostbtn = document.getElementById('updatepostbtn')
const postcontainer = document.getElementById('postcontainer')
const spinner = document.getElementById('spinner')

let postArr=[]

let base_url='https://jsonplaceholder.typicode.com/posts'

function snackbar(msg,icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function makeapicall(methodName,api_url,body = null , successcb,errorcb){
    spinner.classList.remove('d-none')
    body = body ? JSON.stringify(body) : null
    let xhr = new XMLHttpRequest()
    
     xhr.open(methodName,api_url)
     xhr.send(body)
     xhr.onload= function(){
        if(xhr.status>= 200 && xhr.status <= 299){
            let res = xhr.response ? JSON.parse(xhr.response) : {}
           if(methodName==='GET'){
            successcb(res)
           }else if(methodName == 'POST'){
            let obj = {...JSON.parse(body),id:res.id}
            successcb(obj)
           }else if(methodName == 'PATCH' || methodName == 'PUT'){
            successcb(JSON.parse(body))
           }else{
            successcb()
           }
        }else{
            errorcb(xhr)
        }
        spinner.classList.add('d-none')
     }
     xhr.onerror= function(){
        spinner.classList.add('d-none')
        errorcb(xhr)
     }
}
makeapicall('GET',base_url,null,createpostcard,snackbar)

function createpostcard(arr){
    postArr=arr
    let result =''
    arr.forEach(ele=>{
        result += `
         <div class="col-md-3 mb-3" id="${ele.id}">
                <div class="card text-white bg-primary mb-3 h-100"  style="max-width: 18rem;">
                    <div class="card-header">
                        <h4>${ele.title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${ele.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn  btn-sm btn-warning" onclick="onEdit(this)">Edit </button>
                         <button class="btn  btn-sm btn-danger" onclick="onRemove(this)">Remove</button>
                    </div>
                </div>
            </div>
        </div>
        `
    })
    postcontainer.innerHTML=result
    spinner.classList.add('d-none')
    
}

function onsubmit(eve){
    eve.preventDefault()
    let new_obj={
        title:titlecontrol.value,
        userId:userIdcontrol.value,
        body:bodycontrol.value
        
    }
    makeapicall('POST',base_url,new_obj,createsinglecard,snackbar)

}


function createsinglecard(res){
    postArr.unshift(res)
    spinner.classList.add('d-none')
    let col= document.createElement('div')
    col.className=('col-md-3 mb-3')
    col.id=res.id
    col.innerHTML=`
    <div class="card text-white bg-primary mb-3 h-100"  style="max-width: 18rem;">
                    <div class="card-header">
                        <h4>${res.title}</h4>
                    </div>
                    <div class="card-body">
                        <p>${res.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button class="btn  btn-sm btn-warning" onclick="onEdit(this)">Edit </button>
                         <button class="btn  btn-sm btn-danger" onclick="onRemove(this)">Remove</button>
                    </div>
                </div>
            </div>
    `
    postcontainer.prepend(col)
    postform.reset()
}

function onRemove(ele){
    let remove_id = ele.closest('.col-md-3').id
     Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to recover this product!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, cancel!'
    }).then((result)=>{
        if(result.isConfirmed){
 localStorage.setItem('remove_id',remove_id)
    let remove_url = `${base_url}/${remove_id}`
makeapicall('DELETE',remove_url,null,removecallback,snackbar)
        }
    })
   
}


function removecallback(){
   let remove_id= localStorage.getItem('remove_id')
    let card=document.getElementById(remove_id)
    if(card){
        card.remove()
    }

}

function onEdit(ele){
    let edit_id = ele.closest('.col-md-3').id
    localStorage.setItem('edit_id',edit_id)
    let localpost=postArr.find(p=> p.id == edit_id)
    if(localpost){
     editpostcard(localpost)
     return;
    }

    let edit_url = `${base_url}/${edit_id}`
makeapicall('GET',edit_url,null,editpostcard,snackbar)
}


function editpostcard(edit_obj){
   
    titlecontrol.value= edit_obj.title
    userIdcontrol.value = edit_obj.userId
    bodycontrol.value=edit_obj.body

   
    addpostbtn.classList.add('d-none')
    updatepostbtn.classList.remove('d-none')


}

function onupdate(){
    let update_id = localStorage.getItem('edit_id')
       let update_url = `${base_url}/${update_id}`
    let update_obj={
        title:titlecontrol.value,
        userId:userIdcontrol.value,
        body:bodycontrol.value,
        id:update_id
    }
    makeapicall('PATCH',update_url,update_obj,updatepostcard,snackbar)
 

}

function updatepostcard(update_obj){
    let card = document.getElementById(update_obj.id)
    let index = postArr.findIndex(p=> p.id == update_obj.id)
    if(index !== -1){
        postArr[index]= update_obj
    }

    card.querySelector('.card-header h4').innerHTML=update_obj.title
    card.querySelector('.card-body p').innerHTML=update_obj.body
    postform.reset()
    addpostbtn.classList.remove('d-none')
    updatepostbtn.classList.add('d-none')


}
postform.addEventListener('submit',onsubmit)
updatepostbtn.addEventListener('click',onupdate)