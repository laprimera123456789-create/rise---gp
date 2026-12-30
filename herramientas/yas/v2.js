if(!window.__be){window.__be=buildEnvPhoto.toString();}
window.__tin=[1.16,1.0,.80];window.__k=1.35;
buildEnvPhoto=eval('('+__be.replace('new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide})','new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide,color:new THREE.Color(...__tin).multiplyScalar(__k)})')+')');
buildEnv(envFor(trk.T,trk.tod),false);
hemi.color.setRGB(.70,.655,.66);hemi.groundColor.setRGB(.10,.095,.095);hemi.intensity=.86;sun.color.setRGB(1,.78,.62);sun.intensity=.36;1
