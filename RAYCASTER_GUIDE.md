# Guide : Cliquer sur des objets 3D avec Three.js (Raycaster)

## Le concept

Dans un navigateur, un clic donne des coordonnées **2D** (pixels).
Mais ta scène est en **3D**. Comment savoir sur quel objet 3D l'utilisateur a cliqué ?

La réponse : le **Raycaster** — un rayon invisible lancé depuis la caméra, à travers la position de la souris, dans le monde 3D.

```
Écran (2D)                    Monde 3D
┌──────────────┐
│              │              ○ Planète A
│     ✕ clic   │─── rayon ──────────────────→
│              │                    ○ Planète B
└──────────────┘
   Caméra
```

Si le rayon **traverse** un objet, on dit qu'il y a une **intersection**.

---

## Les 4 étapes

### 1. Normaliser les coordonnées de la souris

Le navigateur donne des coordonnées en pixels (`0` à `width`/`height`).
Three.js attend des coordonnées **normalisées** entre `-1` et `+1` :

| Axe | -1          | +1          |
|-----|-------------|-------------|
| x   | bord gauche | bord droit  |
| y   | bord bas    | bord haut   |

**Attention** : l'axe Y est inversé entre le navigateur (0 = haut) et Three.js (0 = milieu, +1 = haut).

```js
const mouse = new THREE.Vector2();

mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
//         ^ le moins inverse l'axe Y
```

### 2. Créer et configurer le Raycaster

```js
const raycaster = new THREE.Raycaster();

// Configure l'origine (caméra) et la direction (vers la souris)
raycaster.setFromCamera(mouse, camera);
```

`setFromCamera` fait deux choses :
- Place l'origine du rayon à la position de la caméra
- Calcule la direction du rayon pour qu'il passe par la position normalisée de la souris

### 3. Tester les intersections

```js
const intersects = raycaster.intersectObjects(clickableObjects);
```

**Paramètres importants :**

| Paramètre | Description |
|-----------|-------------|
| `objects` | Le tableau d'objets à tester |
| `recursive` (optionnel) | Si `true`, teste aussi les enfants des objets |

**Piège courant** : ne passe PAS `scene.children` si ta scène contient des particules ou d'autres objets non-cliquables. Crée un tableau dédié :

```js
const clickableObjects = [mars, venus, earth];
const intersects = raycaster.intersectObjects(clickableObjects);
```

### 4. Exploiter le résultat

`intersects` est un tableau trié par distance (le plus proche en premier). Chaque élément contient :

```js
{
  object,    // le Mesh touché
  point,     // Vector3 — le point exact d'impact sur la surface
  distance,  // distance entre la caméra et le point d'impact
  face,      // la face du mesh touchée
  uv         // coordonnées UV au point d'impact
}
```

```js
if (intersects.length > 0) {
  const hit = intersects[0];

  console.log('Objet :', hit.object.name);      // nécessite object.name = 'mars'
  console.log('Position :', hit.object.position); // centre de l'objet
  console.log('Point exact :', hit.point);        // point sur la surface
  console.log('Distance :', hit.distance);
}
```

---

## Bonnes pratiques

### Nommer tes objets

```js
const mars = new THREE.Mesh(geometry, material);
mars.name = 'mars'; // indispensable pour identifier l'objet au clic
```

### Filtrer les objets cliquables

```js
// Bien — on ne teste que ce qui nous intéresse
const clickableObjects = [mars, venus];
raycaster.intersectObjects(clickableObjects);

// Mauvais — on teste TOUT (particules, helpers, lumières...)
raycaster.intersectObjects(scene.children, true);
```

### OrbitControls et caméra

Si tu utilises `OrbitControls` et que tu veux déplacer la caméra au clic :
- Met à jour `orbitControl.target` (le point que regarde la caméra)
- N'utilise PAS `camera.lookAt()` directement, ça entre en conflit avec OrbitControls

```js
// Correct avec OrbitControls
orbitControl.target.copy(planet.position);

// Incorrect — conflit avec OrbitControls
camera.lookAt(planet.position);
```

### Performance

Le raycasting sur des `Points` (particules) est coûteux car Three.js doit tester chaque point individuellement. Sur un système de 3000+ particules, ça peut causer des ralentissements. C'est une raison de plus pour filtrer avec un tableau dédié.

---

## Résumé visuel

```
Clic souris (pixels)
       │
       ▼
Normalisation (-1 à +1)
       │
       ▼
raycaster.setFromCamera(mouse, camera)
       │
       ▼
raycaster.intersectObjects(clickableObjects)
       │
       ▼
intersects[0] → l'objet le plus proche touché
       │
       ▼
Ton action (animation, info, highlight...)
```

---

## Pour aller plus loin

- **`raycaster.intersectObject(object)`** — teste un seul objet (singulier)
- **`raycaster.params.Points.threshold`** — ajuste la tolérance de clic sur des Points
- **`raycaster.layers`** — système de layers pour filtrer encore plus finement
- Tu peux aussi utiliser le raycaster dans la boucle d'animation pour du **hover** (survol)
