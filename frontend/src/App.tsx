import { GlowBackground } from './components/GlowBackground';

export function App() {
  return (
    <>
      <GlowBackground />
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="glass rounded-2xl px-8 py-6">
          <p className="font-display text-2xl text-ivory">
            Event Ticket Booking System
          </p>
        </div>
      </main>
    </>
  );
}

export default App;
