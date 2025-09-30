document.addEventListener('DOMContentLoaded', () => {
    let goals = JSON.parse(localStorage.getItem('studyGoals')) || [];

    const form = document.getElementById('goal-form');
    const goalsList = document.getElementById('goals-list');
    const sortFilter = document.getElementById('sort-filter');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const goalIdInput = document.getElementById('goal-id');

  
    function saveGoals() {
        localStorage.setItem('studyGoals', JSON.stringify(goals));
        renderGoals();
        updateProgress();
    }

    
    function renderGoals() {
        goalsList.innerHTML = '';
        const filterValue = sortFilter.value;

        
        let filteredGoals = goals.filter(goal => {
            if (filterValue === 'all') return true;
            if (filterValue === 'pending' && !goal.isCompleted) return true;
            if (filterValue === 'completed' && goal.isCompleted) return true;
            if (filterValue === 'high' && goal.priority === 'high') return true;
            return false;
        });

        
        if (filterValue === 'due-date') {
            filteredGoals.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
        }

        if (filteredGoals.length === 0) {
            goalsList.innerHTML = '<p class="no-goals">No goals to display.</p>';
        }

        filteredGoals.forEach(goal => {
            const goalCard = document.createElement('div');
            goalCard.classList.add('goal-card', goal.priority);
            if (goal.isCompleted) {
                goalCard.classList.add('completed');
            }
            goalCard.dataset.id = goal.id;

            goalCard.innerHTML = `
                <h3>${goal.subject}</h3>
                <p>${goal.task}</p>
                <span class="due-date">Due: ${goal.dueDate}</span>
                <div class="goal-actions">
                    <button class="complete-btn">${goal.isCompleted ? 'Uncomplete' : 'Complete'}</button>
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </div>
            `;
            
            goalsList.appendChild(goalCard);
        });
        attachEventListeners();
    }

    
    function updateProgress() {
        const totalGoals = goals.length;
        if (totalGoals === 0) {
            document.getElementById('progress-text').textContent = '0%';
            document.querySelector('.progress-fill').style.width = '0%';
            return;
        }

        const completedGoals = goals.filter(goal => goal.isCompleted).length;
        const progressPercentage = Math.round((completedGoals / totalGoals) * 100);
        
        document.getElementById('progress-text').textContent = `${progressPercentage}%`;
        document.querySelector('.progress-fill').style.width = `${progressPercentage}%`;
    }

  
    function markGoalAsComplete(id) {
        const goal = goals.find(g => g.id === id);
        if (goal) {
            goal.isCompleted = !goal.isCompleted;
            saveGoals();
        }
    }

  
    function deleteGoal(id) {
        goals = goals.filter(g => g.id !== id);
        saveGoals();
    }

    
    function loadGoalForEdit(id) {
        const goalToEdit = goals.find(g => g.id === id);
        if (goalToEdit) {
            document.getElementById('goal-id').value = goalToEdit.id;
            document.getElementById('subject').value = goalToEdit.subject;
            document.getElementById('task').value = goalToEdit.task;
            document.getElementById('due-date').value = goalToEdit.dueDate;
            document.getElementById('priority').value = goalToEdit.priority;
            formSubmitBtn.textContent = 'Update Goal';
        }
    }

    
    function attachEventListeners() {
        goalsList.querySelectorAll('.complete-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.goal-card').dataset.id);
                markGoalAsComplete(id);
            });
        });

        goalsList.querySelectorAll('.edit-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.goal-card').dataset.id);
                loadGoalForEdit(id);
            });
        });

        goalsList.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.goal-card').dataset.id);
                deleteGoal(id);
            });
        });
    }

    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('goal-id').value;

        if (id) {
            
            const goalToUpdate = goals.find(g => g.id === parseInt(id));
            if (goalToUpdate) {
                goalToUpdate.subject = document.getElementById('subject').value;
                goalToUpdate.task = document.getElementById('task').value;
                goalToUpdate.dueDate = document.getElementById('due-date').value;
                goalToUpdate.priority = document.getElementById('priority').value;
            }
        } else {
            
            const newGoal = {
                id: Date.now(),
                subject: document.getElementById('subject').value,
                task: document.getElementById('task').value,
                dueDate: document.getElementById('due-date').value,
                priority: document.getElementById('priority').value,
                isCompleted: false
            };
            goals.push(newGoal);
        }

        saveGoals();
        form.reset();
        document.getElementById('goal-id').value = '';
        formSubmitBtn.textContent = 'Add Goal';
    });

    
    sortFilter.addEventListener('change', renderGoals);


    renderGoals();
    updateProgress();
});