export default function AIControls({ onGenerate, onEdit, onDo }) {
  return (
    <div className="flex gap-3">
      <button onClick={onGenerate} className="px-3 py-2 bg-blue-800 text-white rounded">Gerar com IA</button>
      <button onClick={onEdit} className="px-3 py-2 bg-gray-800 text-white rounded">Editar com IA</button>
      <button onClick={onDo} className="px-3 py-2 bg-green-700 text-white rounded">Fazer com IA</button>
    </div>
  )
}
