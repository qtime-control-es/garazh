// QTime Garage, Trafic X82. Вызов после GLTFLoader с MeshoptDecoder.
export function setTraficState(scene, mode = 'assembled') {
  const root = scene.getObjectByName('QTime_Trafic')
  if (!root) throw new Error('Нет узла QTime_Trafic')
  if (!['assembled','exploded','body'].includes(mode)) throw new Error('Неизвестный режим')
  const suffix = mode === 'exploded' ? '_x' : '_a'
  root.traverse(n => {
    if (n === root) return
    if (n.name.endsWith('_a') || n.name.endsWith('_x')) {
      n.visible = n.name.endsWith(suffix) && (mode !== 'body' || !!n.userData.locked)
    }
  })
  return root
}


// После загрузки базового Trafic 01 и отдельного модуля кузова.
// Входные объекты — scene каждого GLB, без ручного пересчёта масштаба.
// Исходную модель на диске функция не изменяет.
export function installTraficBody02(scene, bodyScene, mode = 'assembled') {
  const base = scene.getObjectByName('QTime_Trafic')
  const body = bodyScene.getObjectByName('QTime_Trafic')
  if (!base || !body || base === body || [base,body].some(n => n.userData.mm_per_unit !== 6225))
    throw Error('Проверьте модель и систему координат')
  if (!['assembled','exploded','body'].includes(mode)) throw Error('Неизвестный режим')
  const replacements = ['a','x'].map(s => {
    const key = 'kuzov_'+s
    const old = base.children.find(n => n.name===key)
    const src = body.children.find(n => n.name===key)
    if (!old || !src || src.children.length!==214 || ![201,214].includes(old.children.length))
      throw Error('Неверный состав кузова')
    const map = new Map(src.children.map(n => [n.name,n]))
    for (const n of old.children) {
      const next = map.get(n.name)
      if (!next || n.userData.num!==next.userData.num || !n.position.equals(next.position))
        throw Error('Нет совпадения по позиции '+n.name)
    }
    return [old,src.clone(true)]
  })
  for (const [old,next] of replacements) {
    base.remove(old)
    base.add(next)
  }
  return setTraficState(scene,mode)
}
