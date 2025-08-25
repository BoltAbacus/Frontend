import { FC, useState } from 'react';

export interface TodoListSectionProps {}

const TodoListSection: FC<TodoListSectionProps> = () => {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Complete Level 2 Practice', completed: false },
    { id: 2, text: 'Take PVP Challenge', completed: false },
    { id: 3, text: 'Review Previous Lessons', completed: true },
  ]);

  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const addTodo = (text: string) => {
    if (text.trim()) {
      setTodos([...todos, { id: Date.now(), text: text.trim(), completed: false }]);
    }
  };

  return (
    <div className="h-full">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        <span className="mr-2">📝</span>
        Today's Tasks
      </h3>
      
      <div className="space-y-3 mb-4">
        {todos.map((todo) => (
          <div 
            key={todo.id}
            className={`flex items-center space-x-3 p-3 rounded-xl transition-all duration-300 ${
              todo.completed 
                ? 'bg-green-500/20 border border-green-400/30' 
                : 'bg-[#080808]/80 hover:bg-[#191919] border border-gold/30'
            }`}
          >
            <button
              onClick={() => toggleTodo(todo.id)}
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                todo.completed 
                  ? 'bg-green-500 border-green-400' 
                  : 'border-gold/50 hover:border-gold'
              }`}
            >
              {todo.completed && <span className="text-white text-xs">✓</span>}
            </button>
            <span className={`flex-1 text-sm ${
              todo.completed ? 'text-green-300 line-through' : 'text-white'
            }`}>
              {todo.text}
            </span>
          </div>
        ))}
      </div>
      
      <div className="flex space-x-2">
        <input
          type="text"
          placeholder="Add new task..."
          className="flex-1 bg-[#080808]/80 text-white text-sm px-3 py-2 rounded-lg border border-gold/30 focus:border-gold focus:outline-none"
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              addTodo((e.target as HTMLInputElement).value);
              (e.target as HTMLInputElement).value = '';
            }
          }}
        />
        <button className="px-3 py-2 bg-gold text-black text-sm font-bold rounded-lg hover:bg-yellow-300 transition-colors">
          +
        </button>
      </div>
    </div>
  );
};

export default TodoListSection; 