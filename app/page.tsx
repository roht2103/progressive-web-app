import Image from "next/image";
import Todo from './components/Todo';
export default function Home() {

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <Todo />
    </div>
  );
}
