export function Footer() {
  return (
    <footer className="bg-darker py-8 border-t border-gray-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-sm font-mono text-gray-500">
        <div className="mb-4 md:mb-0">
          <p>Built with &lt;3 using React, TypeScript & Tailwind</p>
        </div>
        <div>
          <p>&copy; {new Date().getFullYear()} Ousmane Faye. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
