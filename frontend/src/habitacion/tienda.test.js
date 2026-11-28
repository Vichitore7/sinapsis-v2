import {describe,it,expect} from 'vitest';
import {estadoCompra} from './Tienda.jsx';
const s={id:'sillon',precio:12,trajineraRequerida:6};
describe('Tienda por trajineras',()=>{
 it('bloquea una trajinera parcial, ausente o diferente aun con estrellas',()=>{
  expect(estadoCompra(s,[],[{numero:6,superada:false}],1000)).toBe('bloqueado');
  expect(estadoCompra(s,[],[{numero:3,superada:true}],1000)).toBe('bloqueado');
  expect(estadoCompra(s,[],[],1000)).toBe('bloqueado');
 });
 it('exige saldo después de desbloquear y conserva compras previas',()=>{
  const t=[{numero:6,superada:true}];
  expect(estadoCompra(s,[],t,11)).toBe('sinSaldo');
  expect(estadoCompra(s,[],t,12)).toBe('disponible');
  expect(estadoCompra(s,['sillon'],[],0)).toBe('adquirido');
 });
 it('los stickers iniciales no exigen una trajinera',()=>{
  expect(estadoCompra({...s,trajineraRequerida:0},[],[],12)).toBe('disponible');
 });
});
import catalogo from '../../public/habitacion/catalogo.json';
import {stickersDe} from './Tienda.jsx';
describe('Habitaciones en la tienda',()=>{
 it('cada habitación nueva trae sus 10 stickers y el acuario conserva los originales',()=>{
  expect(stickersDe(catalogo,'acuario')).toHaveLength(18);
  for(const h of ['bosque','desierto','espacio','dulceria','nevado']) expect(stickersDe(catalogo,h)).toHaveLength(10);
 });
 it('las habitaciones usan las mismas reglas de compra que los stickers',()=>{
  const desierto=catalogo.habitaciones.find(h=>h.id==='desierto');
  expect(estadoCompra(desierto,['acuario'],[],1000)).toBe('bloqueado');
  expect(estadoCompra(desierto,['acuario'],[{numero:3,superada:true}],desierto.precio)).toBe('disponible');
  expect(estadoCompra(desierto,['acuario','desierto'],[],0)).toBe('adquirido');
 });
});
import {estadoAmpliacion} from './Tienda.jsx';
import {escenarioDe,imagenFondo} from './geometria.js';
describe('Ampliar el cuarto',()=>{
 const [,mediana,grande]=catalogo.ampliaciones;
 it('va en orden y el grande pide su trajinera',()=>{
  expect(estadoAmpliacion(mediana,0,[],1000)).toBe('disponible');
  expect(estadoAmpliacion(grande,0,[{numero:6,superada:true}],1000)).toBe('bloqueado');
  expect(estadoAmpliacion(grande,1,[],1000)).toBe('bloqueado');
  expect(estadoAmpliacion(grande,1,[{numero:6,superada:true}],grande.precio)).toBe('disponible');
  expect(estadoAmpliacion(mediana,2,[],0)).toBe('adquirido');
 });
 it('el cuarto crece desde la esquina del fondo y usa su propio dibujo',()=>{
  const normal=escenarioDe(catalogo,0), g=escenarioDe(catalogo,2);
  expect(normal.ancho).toBe(960);
  expect(g.ancho).toBeGreaterThan(normal.ancho);
  expect(g.suelo[1][1]).toBe(normal.suelo[1][1]);
  expect(imagenFondo('fondos/bosque.svg',catalogo,2)).toBe('fondos/bosque-grande.svg');
  expect(imagenFondo('fondos/bosque.svg',catalogo,0)).toBe('fondos/bosque.svg');
 });
});
