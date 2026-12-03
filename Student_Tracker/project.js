const assignmentForm = document.getElementById("assignmentForm");
const assignmentList= document.getElementById("assignmentList");
const exportButton = document.getElementById("exportAssignments");
const importButton= document.getElementById("importButton");
const importFile = document.getElementById("importFile");
const cancelEditButton = document.getElementById("cancelEdit");
const assignmentFilter = document.getElementById("assignmentFilter");
const assignmentSort = document.getElementById("assignmentSort");
const assignmentName = document.getElementById("assignmentName");
const courseName = document.getElementById("courseName");
const deadline = document.getElementById("deadline");
const searchlnput = document.getElementById("searchbutton");
const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

let editlndex = null;

let assignments = JSON.parse(localStorage.getItem("assignments"))|| '[]';

function saveAssignments(){
    localStorage.setItem("assignments",JSON.stringify(assignments));
}
function updateDashboard(){
    totalCount.textContent=assignments.length;

    const completed = assignments.filter(function(assignment){
        return assignment.completed ===true;
    }).length;
    completedCount.textContent = completed;
    pendingCount.textContent = assignments.length-completed;
}
function displayAssignments(){
    assignmentList.innerHTML="";

    updateDashboard();

    const searchTerm = searchlnput.value.toLowerCase().trim();
    const filterValue = assignmentFilter.value;

    let sortedAssignments = [...assignments];

    if(assignmentSort.value==="earliest"){
        sortedAssignments.sort((a,b) => new 
        Date(a.date)-new Date(b.date));
    }
    else if(assignmentSort.value==="latest"){
        sortedAssignments.sort((a,b)=>new Date(b.date)-new Date(a.date));
    }
    else if(assignmentSort.value==="alphabetical"){
        sortedAssignments.sort((a,b)=> a.name.localeCompare(b.name));
    }

    sortedAssignments.forEach(function(assignment){
        const index = assignments.indexOf(assignment);
        const searchTerm = searchlnput.value.toLowerCase().trim();

        const matchesSearch = assignment.name.toLowerCase().includes(searchTerm)||
        assignment.course.toLowerCase().includes(searchTerm);

        if(!matchesSearch){
            return;
        }
        if(filterValue==="completed"&&! assignment.completed){
            return;
        }
        if(filterValue==="pending"&& assignment.completed){
            return;
        }
        const listltem= document.createElement("li");
        listltem.classList.add("assignment-card");

        if(assignment.completed){
            listltem.classList.add("completed");
        }

        const assignmentlnfo=document.createElement("div");

        assignmentlnfo.innerHTML=`
            <h3>${assignment.name}</h3>
            <p><strong>Course:</strong>
             ${assignment.course}</p>
            <p><strong>Due date:</strong>${assignment.date}</p>
            <p><strong>Status:</strong><span class="status-text">
            ${assignment.completed?"Completed":new Date(assignment.date)<new Date()
                ?"Overdue":"Pending"}</span></p>`;

        const statusText= assignmentlnfo.querySelector(".status-text");
        if(!assignment.completed&&new Date(assignment.date)< new Date()){
            statusText.classList.add("overdue")
        }        
            
        if(!assignment.completed&&new Date(assignment.date)<new Date()){
        assignmentlnfo.classList.add("overdue");}

        listltem.appendChild(assignmentlnfo);
        
        const completeButton = document.createElement("button");

        completeButton.textContent= assignment.completed
        ?"Undo"
        :"Complete";
        
        completeButton.addEventListener("click",function(){
            assignments[index].completed = !
            assignments[index].completed;

            saveAssignments();
            displayAssignments();
        });
        listltem.appendChild(completeButton);

        const deleteButton = document.createElement("button");

        deleteButton.textContent="Delete";

        const editButton = document.createElement("button");
        editButton.textContent="Edit";

        deleteButton.addEventListener("click",function(){
            assignments.splice(index,1);

            saveAssignments();
            displayAssignments();
        });
        listltem.appendChild(deleteButton);

        exportButton.addEventListener("click",function(){
            const data = JSON.stringify(assignments,null,2);

            const blob = new Blob([data],{
                type:"application/json"
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href=url;
            link.download ="my_assignments.json";
            link.click();
            URL.revokeObjectURL(url);
        });
        importButton.addEventListener("click",function(){
            importFile.click();
        });
        importFile.addEventListener("change",function(event){
            const file = event.target.files[0];
            if(!file){
                return;
            }
            const reader = new FileReader();
            reader.onload = function(e){
                const importedAssignments = JSON.parse(e.target.result);
                console.log(importedAssignments);
            };
            reader.readAsText(file);   
        });




        listltem.appendChild(editButton);
        editButton.addEventListener("click",function(){
            editlndex=index;
            assignmentName.value=assignment.name;
            courseName.value=assignment.course;
            deadline.value=assignment.date;

        cancelEditButton.addEventListener("click",function(){
            editlndex=null;
            assignmentForm.reset();
        });    
        });
        assignmentList.appendChild(listltem);
    });
}
assignmentForm.addEventListener("submit",function(evnt){
    evnt.preventDefault();
       const newAssignment={
        name:assignmentName.value.trim(),
        course:courseName.value.trim(),
        date:deadline.value,
    completed:false
   };
   

    if(!newAssignment.name||!newAssignment.course||!newAssignment.date){
        alert("Please fill in all fields");
        return;
    }
    if(editlndex !==null){
        assignments[editlndex] ={
            ...assignments[editlndex],
            ...newAssignment,
            completed:assignments[editlndex].completed
        };
        editlndex = null;
    }else{
        assignments.push(newAssignment)
    }

   saveAssignments();

   assignmentForm.reset();

   displayAssignments();
});

assignmentSort.addEventListener("change",displayAssignments);
searchlnput.addEventListener("input",displayAssignments);
assignmentFilter.addEventListener("change",displayAssignments);
displayAssignments();
