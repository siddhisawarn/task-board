import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";

import "./App.css";


function App() {


  const [session, setSession] = useState(null);

  const [showProfile, setShowProfile] = useState(false);

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [isSignup, setIsSignup] = useState(false);



  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [pinnedTasks, setPinnedTasks] = useState([]);

  const [newTask, setNewTask] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("");

const [searchText, setSearchText] = useState("");

const [filterPriority, setFilterPriority] = useState("all");

const [filterCategory, setFilterCategory] = useState("all");

const [sortOption, setSortOption] = useState("newest");

const [taskFilter, setTaskFilter] = useState("all");
const [darkMode, setDarkMode] = useState(
  localStorage.getItem("darkMode") === "true"
);

const [editingId, setEditingId] = useState(null);

const [editingText, setEditingText] = useState("");

const [editingDescription, setEditingDescription] = useState("");

const [editingPriority, setEditingPriority] = useState("medium");

const [editingDueDate, setEditingDueDate] = useState("");

const [editingCategory, setEditingCategory] = useState("");

const [selectedTask, setSelectedTask] = useState(null);



  const columns = [
    {
      id:"todo",
      title:"To Do"
    },
    {
      id:"in_progress",
      title:"In Progress"
    },
    {
      id:"in_review",
      title:"In Review"
    },
    {
      id:"done",
      title:"Done"
    }
  ];




useEffect(()=>{

  localStorage.setItem(
    "darkMode",
    darkMode
  );


  if(darkMode){

    document.body.classList.add("dark");

  }

  else{

    document.body.classList.remove("dark");

  }


},[darkMode]);
  useEffect(()=>{

    checkUser();


    const {
      data:{subscription}
    } = supabase.auth.onAuthStateChange(
      (_event, session)=>{

        setSession(session);

        if(session){

          loadTasks(session.user.id);

        }

      }
    );


    return ()=>{

      subscription.unsubscribe();

    };


  },[]);






async function checkUser(){

  const {
    data:{session}
  } = await supabase.auth.getSession();


  setSession(session);


  if(session){

    await loadTasks(session.user.id);

  }

  else{

    setLoading(false);

  }

}






function showMessage(text){

  setMessage(text);

  setTimeout(()=>{

    setMessage("");

  },3000);

}


  async function signup(){


    const {error}=await supabase.auth.signUp({

      email,

      password

    });



    if(error){

      showMessage(error.message);

      return;

    }


    alert("Account created! Check your email if confirmation is required.");

  }







  async function login(){


    const {error}=await supabase.auth.signInWithPassword({

      email,

      password

    });



    if(error){

      alert(error.message);

    }


  }







  async function logout(){


    await supabase.auth.signOut();


    setTasks([]);


  }






  async function loadTasks(userId){

    setLoading(true);

    const {data,error}=await supabase

      .from("tasks")

      .select("*")

      .eq("user_id",userId);



    if(error){

      console.log(error);

      return;

    }



    setTasks(data || []);
    setLoading(false);


}


async function addTask(){

  if(!newTask.trim()) return;


  const {data,error}=await supabase

    .from("tasks")

    .insert([
      {
        title:newTask,
        description:description,
        status:"todo",
        priority:priority,
        due_date:dueDate || null,
        pinned:false,
        category:category,
        user_id:session.user.id
      }
    ])

    .select();



  if(error){

    alert(error.message);
    return;

  }


  setTasks([
    ...tasks,
    data[0]
  ]);
showMessage("✅ Task added successfully");

  setNewTask("");
  setDescription("");
  setPriority("medium");
  setDueDate("");

}




async function togglePin(id){

  const task = tasks.find(
    task=>task.id===id
  );


  const {error}=await supabase

    .from("tasks")

    .update({

      pinned:!task.pinned

    })

    .eq("id",id);



  if(error){

    alert(error.message);

    return;

  }



  setTasks(

    tasks.map(task=>

      task.id===id

      ?

      {

        ...task,

        pinned:!task.pinned

      }

      :

      task

    )

  );

}
async function deleteTask(id){


  const confirmDelete = window.confirm(
    "Are you sure you want to delete this task?"
  );


  if(!confirmDelete){
    return;
  }



  const {error}=await supabase
    .from("tasks")
    .delete()
    .eq("id",id);



  if(error){

    alert(error.message);
    return;

  }



  setTasks(
    tasks.filter(
      task=>task.id!==id
    )
  );
showMessage("🗑️ Task deleted");

}





async function updateTask(id){


  const {error}=await supabase
    .from("tasks")
   .update({

  title: editingText,

  description: editingDescription,

  priority: editingPriority,

  due_date: editingDueDate,

  category: editingCategory

})
    .eq("id", id);



  if(error){

    alert(error.message);

    return;

  }



  setTasks(

    tasks.map(task =>

      task.id === id

      ?

      {

        ...task,

        title: editingText,

        description: editingDescription,

        priority: editingPriority,

        due_date: editingDueDate,

        category: editingCategory

      }

      :

      task

    )

  );



setEditingId(null);

setEditingText("");

setEditingDescription("");

setEditingPriority("medium");

setEditingDueDate("");

setEditingCategory("");

showMessage("✅ Task updated");

}





async function handleDragEnd(result){


  if(!result.destination) return;



  const taskId=result.draggableId;

  const newStatus=result.destination.droppableId;



  setTasks(

    tasks.map(task=>

      task.id.toString()===taskId

      ?

      {
        ...task,
        status:newStatus
      }

      :

      task

    )

  );



  await supabase

    .from("tasks")

    .update({
      status:newStatus
    })

    .eq("id",taskId);


}





function priorityColor(level){

  if(level==="high")
    return "#ef4444";


  if(level==="low")
    return "#22c55e";


  return "#eab308";

}
function statusColor(status){

  if(status==="todo")
    return "#6b7280";


  if(status==="in_progress")
    return "#3b82f6";


  if(status==="in_review")
    return "#8b5cf6";


  if(status==="done")
    return "#22c55e";


  return "#9ca3af";

}




function priorityName(level){

  if(level==="high")
    return "High";


  if(level==="low")
    return "Low";


  return "Medium";

}
function statusName(status){

  if(status==="in_progress")
    return "In Progress";


  if(status==="in_review")
    return "In Review";


  if(status==="done")
    return "Done";


  return "To Do";

}
function categoryColor(category){

  const colors = {

    School:"#2563eb",

    Work:"#16a34a",

    Personal:"#9333ea",

    University:"#ea580c"

  };


  return colors[category] || "#64748b";

}
function dueStatus(date){


  if(!date){
    return "";
  }


  const today = new Date();

  today.setHours(0,0,0,0);



  const due = new Date(date);

  due.setHours(0,0,0,0);



  const difference =
    Math.ceil(
      (due - today)
      /
      (1000 * 60 * 60 * 24)
    );



  if(difference < 0){

    return "overdue";

  }



  if(difference === 0){

    return "today";

  }



  return "upcoming";


}



const totalTasks = tasks.length;

const categoryCounts = tasks.reduce((acc, task)=>{

  if(task.category){

    acc[task.category] = 
      (acc[task.category] || 0) + 1;

  }

  return acc;

}, {});

const pinnedTasksList = tasks.filter(
  task => task.pinned
);
const upcomingTasks = tasks.filter(task=>{

  if(!task.due_date) return false;

  const today = new Date();

  const due = new Date(task.due_date);

  return due >= today && task.status !== "done";

});
const completedTasks = tasks.filter(
  task => task.status === "done"
).length;

const todoTasks = tasks.filter(
  task => task.status === "todo"
).length;

const progressTasks = tasks.filter(
  task => task.status === "in_progress"
).length;

const reviewTasks = tasks.filter(
  task => task.status === "in_review"
).length;


const completionPercentage = totalTasks === 0
  ? 0
  : Math.round(
      tasks.reduce((total, task) => {

        if(task.status === "in_progress"){
          return total + 0.5;
        }

        if(task.status === "in_review"){
          return total + 0.75;
        }

        if(task.status === "done"){
          return total + 1;
        }

        return total;

      },0)
      /
      totalTasks
      *
      100
    );
    const statusPercentages = {

  todo:
    totalTasks === 0
    ?
    0
    :
    Math.round((todoTasks / totalTasks) * 100),


  in_progress:
    totalTasks === 0
    ?
    0
    :
    Math.round((progressTasks / totalTasks) * 100),


  in_review:
    totalTasks === 0
    ?
    0
    :
    Math.round((reviewTasks / totalTasks) * 100),


  done:
    totalTasks === 0
    ?
    0
    :
    Math.round((completedTasks / totalTasks) * 100)

};
const categories = [

  "all",

  ...new Set(

    tasks

    .map(task=>task.category)

    .filter(Boolean)

  )

];


    const filteredTasks = tasks

.filter(task=>{


  const searchMatch =
    task.title
    .toLowerCase()
    .includes(
      searchText.toLowerCase()
    );


  const priorityMatch =
    filterPriority==="all"
    ||
    task.priority===filterPriority;

    const categoryMatch =
    filterCategory==="all"
    ||
    task.category===filterCategory;
const taskFilterMatch =

  taskFilter==="all"

  ||

  (
    taskFilter==="completed"
    &&
    task.status==="done"
  )

  ||

  (
    taskFilter==="overdue"
    &&
    task.due_date
    &&
    new Date(task.due_date) < new Date()
    &&
    task.status!=="done"
  )

  ||

  (
    taskFilter==="today"
    &&
    task.due_date === new Date()
    .toISOString()
    .split("T")[0]
  );

return searchMatch && priorityMatch && taskFilterMatch && categoryMatch;
})


.sort((a,b)=>{


  if(sortOption==="newest"){

    return new Date(b.created_at) - new Date(a.created_at);

  }


  if(sortOption==="oldest"){

    return new Date(a.created_at) - new Date(b.created_at);

  }


  if(sortOption==="due"){

    return new Date(a.due_date) - new Date(b.due_date);

  }


  if(sortOption==="priority"){


    const priorityValue = {

      high:3,

      medium:2,

      low:1

    };


    return (

      priorityValue[b.priority || "medium"]

      -

      priorityValue[a.priority || "medium"]

    );

  }


  return 0;


});






if(loading){

return (

<div className="app">
{
message &&

<div className="notification">

{message}

</div>

}
<h2>
⏳ Loading tasks...
</h2>

</div>

);

}
if(!session){


return (

<div className="app">


<h1 className="title">
✨ My Task Board
</h1>


<h2>
{
isSignup
?
"Create Account"
:
"Login"
}
</h2>



<input

placeholder="Email"

value={email}

onChange={(e)=>setEmail(e.target.value)}

/>



<br/><br/>



<input

type="password"

placeholder="Password"

value={password}

onChange={(e)=>setPassword(e.target.value)}

/>



<br/><br/>



<button

onClick={
isSignup
?
signup
:
login
}

>

{
isSignup
?
"Sign Up"
:
"Login"
}

</button>



<p>

<button

onClick={()=>setIsSignup(!isSignup)}

>

{
isSignup
?
"Already have account? Login"
:
"Create new account"
}

</button>

</p>


</div>

);


}






return (

<div className="app">


<div className="profile">

<div>

<h3>
Welcome 👋
</h3>

<p>
{session.user.email}
</p>

</div>


<div className="profile-buttons">


<button

onClick={()=>setDarkMode(!darkMode)}

>

{
darkMode
?
"☀️ Light Mode"
:
"🌙 Dark Mode"
}

</button>



<button

className="profile-btn"

onClick={()=>setShowProfile(!showProfile)}

>

<span className="avatar">

{
session.user.email
.charAt(0)
.toUpperCase()
}

</span>

Profile

</button>



{
showProfile &&

<div className="profile-card">

<h3>
Account
</h3>


<p>
{session.user.email}
</p>


<p>
Total Tasks: {tasks.length}
</p>


<p>
Completed: {
tasks.filter(
task=>task.status==="done"
).length
}
</p>


<button

onClick={logout}

>

Logout

</button>


</div>

}






</div>


</div>



<h1 className="title">
✨ My Task Board
</h1>


<p className="subtitle">
Manage your tasks visually
</p>
<div className="dashboard">

<div className="stat-card">

<h3>
Total Tasks
</h3>

<p>
{totalTasks}
</p>

</div>
<div className="pinned-section">

<h2>
📌 Pinned Tasks
</h2>


{

pinnedTasksList.length === 0

?

<p>
No pinned tasks yet 📭
</p>


:

pinnedTasksList.map(task=>(

<div

key={task.id}

className="pinned-task"

>

⭐ {task.title}

</div>

))

}

</div>


<div className="stat-card">

<h3>
To Do
</h3>

<p>
{todoTasks}
</p>

</div>


<div className="upcoming-section">

<h2>
📅 Upcoming Tasks
</h2>


{

upcomingTasks.length === 0

?

<p>
No upcoming tasks 📭
</p>


:

upcomingTasks.map(task=>(

<div

key={task.id}

className="upcoming-task"

>

🔥 {task.title}

<br/>

📅 {task.due_date}

</div>

))

}

</div>



<div className="stat-card">

<h3>
In Progress
</h3>

<p>
{progressTasks}
</p>

</div>



<div className="stat-card">

<h3>
In Review
</h3>

<p>
{reviewTasks}
</p>

</div>



<div className="stat-card">

<h3>
Completed
</h3>

<p>
{completedTasks}
</p>

</div>



<div className="stat-card completion-card">

<h3>
Completion
</h3>


<div className="progress-container">

<div

className="progress-bar"

style={{
width:`${completionPercentage}%`
}}

>

</div>

</div>


<p>
{completionPercentage}%
</p>


</div>


<div className="stat-card progress-card">

<h3>
📊 Task Progress
</h3>


<p>
🟦 To Do: {statusPercentages.todo}%
</p>


<p>
🟪 In Progress: {statusPercentages.in_progress}%
</p>


<p>
🟣 In Review: {statusPercentages.in_review}%
</p>


<p>
🟩 Completed: {statusPercentages.done}%
</p>


</div>


<div className="stat-card category-card">

<h3>
🏷️ Categories
</h3>


{

Object.keys(categoryCounts).length === 0

?

<p>
No categories yet
</p>

:

Object.entries(categoryCounts).map(
([category,count])=>(

<p key={category}>

{category}: {count}

</p>

)

)

}

</div>

</div>





<div className="input-area">


<input

value={newTask}

onChange={(e)=>setNewTask(e.target.value)}

placeholder="Task title"

/>



<input

value={description}

onChange={(e)=>setDescription(e.target.value)}

placeholder="Description"

/>




<select

value={priority}

onChange={(e)=>setPriority(e.target.value)}

>

<option value="high">
High
</option>

<option value="medium">
Medium
</option>

<option value="low">
Low
</option>


</select>
<select

value={filterCategory}

onChange={(e)=>setFilterCategory(e.target.value)}

>

{

categories.map(category=>(

<option

key={category}

value={category}

>

{
category==="all"
?
"All Categories"
:
category
}

</option>

))

}

</select>



<input

type="date"

value={dueDate}

onChange={(e)=>setDueDate(e.target.value)}

/>
<input

value={category}

onChange={(e)=>setCategory(e.target.value)}

placeholder="Category (Work, School, Personal)"

 />



<button

onClick={addTask}

>

Add Task

</button>


</div>





<div className="input-area">


<input

placeholder="🔍 Search"

value={searchText}

onChange={(e)=>setSearchText(e.target.value)}

/><select

value={sortOption}

onChange={(e)=>setSortOption(e.target.value)}

>

<option value="newest">
Newest
</option>


<option value="oldest">
Oldest
</option>


<option value="due">
Due Date
</option>


<option value="priority">
Priority
</option>


</select>
<select

value={taskFilter}

onChange={(e)=>setTaskFilter(e.target.value)}

>

<option value="all">
All
</option>

<option value="completed">
Completed
</option>

<option value="overdue">
Overdue
</option>

<option value="today">
Today
</option>

</select>



<select

value={filterPriority}

onChange={(e)=>setFilterPriority(e.target.value)}

>

<option value="all">
All
</option>

<option value="high">
High
</option>

<option value="medium">
Medium
</option>

<option value="low">
Low
</option>


</select>


</div>






<DragDropContext onDragEnd={handleDragEnd}>


<div className="board">



{

columns.map(column=>(


<Droppable

key={column.id}

droppableId={column.id}

>


{(provided, snapshot)=>(


<div

className={
snapshot.isDraggingOver
?
"column dragging-over"
:
"column"
}

ref={provided.innerRef}

{...provided.droppableProps}

>


<h2>
{column.title}
</h2>


{

filteredTasks.filter(
task=>task.status===column.id
).length === 0 &&

<p className="empty-message">

No tasks here 📭

</p>

}



{

filteredTasks

.filter(task=>task.status===column.id)

.sort((a,b)=>

Number(b.pinned) - Number(a.pinned)

)

.map((task,index)=>(


<Draggable

key={task.id}

draggableId={task.id.toString()}

index={index}

>


{(provided)=>(


<div

className={
  task.status==="done"
  ?
  "task-card completed-task"
  :
  "task-card"
}

ref={provided.innerRef}

{...provided.draggableProps}

{...provided.dragHandleProps}

onClick={()=>setSelectedTask(task)}

>



<span

style={{

background:priorityColor(task.priority || "medium"),

color:"white",

padding:"4px 8px",

borderRadius:"10px"

}}

>

{priorityName(task.priority || "medium")}

</span>
<span

className="status-badge"

style={{

background: statusColor(task.status),

color:"white",

padding:"4px 8px",

borderRadius:"10px"

}}

>

{statusName(task.status)}

</span>
{
task.pinned &&

<span className="pinned-badge">

⭐ PINNED

</span>
}


<h3>
{task.title}
</h3>



{
task.description &&
<p>
📝 {task.description}
</p>
}
{
task.category &&

<p

className="category-badge"

style={{

background: categoryColor(task.category),

color:"white",

padding:"4px 10px",

borderRadius:"10px"

}}

>

🏷️ {task.category}

</p>

}



{
task.due_date &&

<p

className={
dueStatus(task.due_date)
}

>

{
dueStatus(task.due_date)==="overdue"

?

"⚠️ Overdue: "

:

dueStatus(task.due_date)==="today"

?

"🔥 Due Today: "

:

"📅 Due: "

}

{task.due_date}

</p>

}
{
task.created_at &&

<p className="created-date">

📌 Created:

{" "}

{new Date(task.created_at).toLocaleDateString()}

</p>

}



<button

className="pin"

onClick={()=>togglePin(task.id)}

>

{
task.pinned
?
"📌 Unpin"
:
"📍 Pin"
}

</button>



<button

className="edit"

onClick={()=>{

console.log("EDIT TASK:", task);


setEditingId(task.id);

setEditingText(task.title || "");

setEditingDescription(task.description || "");

setEditingPriority(task.priority || "medium");

setEditingDueDate(task.due_date || "");

}}

>

Edit

</button>





<button

className="delete"

onClick={()=>deleteTask(task.id)}

>

Delete

</button>





{
editingId===task.id &&

<div className="edit-form">


<input

value={editingText || ""}

placeholder="Task title"

onChange={(e)=>setEditingText(e.target.value)}

/>



<input

value={editingDescription || ""}

placeholder="Description"

onChange={(e)=>setEditingDescription(e.target.value)}

/>


<input

value={editingCategory || ""}

placeholder="Category"

onChange={(e)=>setEditingCategory(e.target.value)}

/>



<select

value={editingPriority || "medium"}

onChange={(e)=>setEditingPriority(e.target.value)}

>

<option value="low">
Low
</option>


<option value="medium">
Medium
</option>


<option value="high">
High
</option>


</select>



<input

type="date"

value={editingDueDate || ""}

onChange={(e)=>setEditingDueDate(e.target.value)}

/>



<button

className="save"

onClick={()=>updateTask(task.id)}

>

Save

</button>


</div>

}



</div>


)}



</Draggable>


))


}



{provided.placeholder}


</div>


)}


</Droppable>


))


}



</div>


</DragDropContext>



{
selectedTask &&

<div
className="modal-overlay"
onClick={()=>setSelectedTask(null)}
>


<div

className="task-modal"

onClick={(e)=>e.stopPropagation()}

>


<h2>
{selectedTask.title}
</h2>


<p>
📝 {selectedTask.description || "No description"}
</p>


<p>
Priority:
{" "}
{priorityName(selectedTask.priority || "medium")}
</p>


<p>
Status:
{" "}
{statusName(selectedTask.status)}
</p>
{
selectedTask.category &&

<p

style={{

background: categoryColor(selectedTask.category),

color:"white",

padding:"6px 12px",

borderRadius:"12px",

display:"inline-block"

}}

>

🏷️ {selectedTask.category}

</p>

}

{
selectedTask.due_date &&

<p>

{
dueStatus(selectedTask.due_date)==="overdue"
?
"⚠️ Overdue: "
:
dueStatus(selectedTask.due_date)==="today"
?
"🔥 Due Today: "
:
"📅 Due: "
}

{selectedTask.due_date}

</p>

}


{
selectedTask.created_at &&

<p>

📌 Created:

{" "}

{new Date(selectedTask.created_at).toLocaleDateString()}

</p>

}


<button

onClick={()=>{

setEditingId(selectedTask.id);

setEditingText(selectedTask.title || "");

setEditingDescription(selectedTask.description || "");

setEditingPriority(selectedTask.priority || "medium");

setEditingDueDate(selectedTask.due_date || "");

setEditingCategory(selectedTask.category || "");

setSelectedTask(null);

}}

>

✏️ Edit Task

</button>


<button

onClick={()=>{

deleteTask(selectedTask.id);

setSelectedTask(null);

}}

>

🗑️ Delete Task

</button>


<button

className="close-modal"

onClick={()=>setSelectedTask(null)}

>

Close

</button>

</div>


</div>

}



</div>


);

}


export default App;