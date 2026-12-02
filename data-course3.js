/* ===== Linux Admin-EAM — Cours 7 à 8 (français) ===== */
window.CHAPTERS = window.CHAPTERS.concat([
{
id:'ch7', num:'07', title:'Disques, partitions et swap', sub:'Préparer un disque, monter un système de fichiers et ajouter du swap.', source:'Ses 04 · Lab 07', color:'#e07b3c', minutes:40, icon:'💽',
sections:[
{id:'ch7-s1', title:'Voir les disques et partitions', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>lsblk
lsblk -f
blkid
fdisk -l
parted -l
df -h
findmnt</code></div>
<p><code>lsblk</code> affiche l’arbre des disques et partitions ; <code>-f</code> ajoute le système de fichiers, le label et l’UUID. <code>blkid</code> donne UUID/TYPE. <code>fdisk -l</code> et <code>parted -l</code> listent les tables de partitions. <code>df -h</code> montre l’espace utilisé par système de fichiers ; <code>findmnt</code> affiche les montages.</p>
<p>Noms courants : <code>/dev/sda</code>, <code>/dev/sda1</code> (SATA/SCSI), <code>/dev/vda</code> (virtio), <code>/dev/nvme0n1</code>, <code>/dev/nvme0n1p1</code> (NVMe). Un disque peut être monté directement sans partition, mais c’est rare en production.</p>
`},
{id:'ch7-s2', title:'MBR, GPT et partitions', html:`
<div class="table-wrap"><table><thead><tr><th></th><th>MBR (msdos)</th><th>GPT</th></tr></thead><tbody>
<tr><td>Partitions</td><td>4 primaires max ; étendue + logiques</td><td>128 par défaut</td></tr>
<tr><td>Taille disque</td><td>Limité à 2 TiB</td><td>Très grande</td></tr>
<tr><td>Amorçage</td><td>BIOS/legacy</td><td>UEFI recommandé</td></tr>
<tr><td>Sauvegarde</td><td>Pas de copie de la table</td><td>Copie de secours en fin de disque</td></tr>
</tbody></table></div>
<p>Avec MBR, <code>sda1</code> à <code>sda4</code> sont primaires ; <code>sda5</code> et suivantes sont logiques dans une partition étendue. Avec GPT, les partitions sont numérotées à partir de 1 sans distinction primaire/logique.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>parted /dev/sdb
(parted) mklabel gpt
(parted) mkpart primary xfs 1MiB 5GiB
(parted) print
(parted) quit
partprobe /dev/sdb</code></div>
<div class="callout warn"><span class="callout-ico">⚠️</span><div><code>mklabel</code> détruit la table de partitions et les données. Vérifiez le disque cible avec <code>lsblk</code> avant toute opération.</div></div>
`},
{id:'ch7-s3', title:'Créer et monter un système de fichiers', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>mkfs.ext4 /dev/sdb1
mkfs.xfs /dev/sdb1
mkdir -p /data
mount /dev/sdb1 /data
blkid /dev/sdb1
df -h /data
findmnt /data</code></div>
<p><strong>ext4</strong> est le système de fichiers classique, avec journalisation et redimensionnement à chaud. <strong>XFS</strong> est le défaut RHEL 10, performant sur les gros volumes, mais <strong>ne peut pas être réduit</strong> ; il peut être agrandi.</p>
<p>Pour un montage persistant, ajoutez une ligne dans <code>/etc/fstab</code> avec l’UUID :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>UUID=xxxx-xxxx /data xfs defaults 0 0
mount -a
systemctl daemon-reload</code></div>
<p><code>mount -a</code> monte toutes les entrées non montées ; testez avant de redémarrer. Les erreurs fstab peuvent bloquer le démarrage. Pour un disque non critique, ajoutez <code>nofail</code>.</p>
`},
{id:'ch7-s4', title:'Swap : partition ou fichier', html:`
<p>Le swap étend la mémoire virtuelle sur disque. Une partition swap se crée avec le type <code>82</code> (MBR) ou <code>19</code> (GPT), puis :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>mkswap /dev/sdb2
swapon /dev/sdb2
swapon --show
free -h
<span class="cmt"># /etc/fstab :</span>
UUID=xxxx none swap defaults 0 0</code></div>
<p>Pour un fichier swap :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile</code></div>
<p>Le swap peut être priorisé (<code>pri=</code> dans fstab). <code>swapoff -a</code> désactive tout le swap ; il faut alors avoir assez de RAM. Vérifiez <code>/proc/swaps</code> ou <code>swapon --show</code>.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div><code>free -h</code> affiche RAM et swap. Une valeur swap utilisée élevée n’est pas forcément un problème, mais associée à une charge I/O, elle indique une pression mémoire.</div></div>
`},
{id:'ch7-s5', title:'Diagnostic et espace disque', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>df -hT
df -i
du -sh /var/*
du -xhd1 /var
find /var -type f -size +500M
lsof +L1
mount | grep ro,</code></div>
<p><code>df -h</code> = espace par système de fichiers ; <code>df -i</code> = inodes (un disque peut être plein même avec de l’espace libre si les inodes sont épuisés). <code>du</code> mesure la consommation par dossier. <code>lsof +L1</code> trouve les fichiers supprimés encore ouverts (espace non libéré).</p>
<p>Un montage en lecture seule (<code>ro</code>) peut venir d’une erreur I/O : consultez <code>dmesg</code> et <code>journalctl -k</code>. Ne forcez pas <code>fsck</code> sur un système monté en écriture : démontez-le d’abord.</p>
`}
],
key:[
'lsblk -f, blkid, df -h et findmnt pour l’état des disques/montages.',
'MBR : 4 primaires, 2 TiB max ; GPT : 128 partitions, gros disques.',
'XFS = défaut RHEL, agrandissable mais non réductible.',
'fstab par UUID + mount -a ; nofail pour un disque non critique.',
'mkswap + swapon + fstab pour activer le swap.',
'df -i pour les inodes ; lsof +L1 pour les fichiers supprimés ouverts.'
],
cmds:[
{c:'lsblk -f',d:'Arbre des disques avec systèmes de fichiers.'},
{c:'blkid /dev/sdb1',d:'UUID et type.'},
{c:'fdisk -l',d:'Liste les partitions (MBR/GPT).'},
{c:'parted /dev/sdb',d:'Éditeur de partitions (mklabel, mkpart).'},
{c:'mkfs.xfs /dev/sdb1',d:'Crée un système de fichiers XFS.'},
{c:'mount /dev/sdb1 /data',d:'Montage manuel.'},
{c:'mount -a',d:'Monte tout ce qui est dans fstab.'},
{c:'mkswap /dev/sdb2',d:'Initialise une zone de swap.'},
{c:'swapon --show',d:'Affiche les swaps actifs.'},
{c:'df -i',d:'Utilisation des inodes.'},
{c:'du -xhd1 /var',d:'Taille des dossiers de /var.'}
],
traps:[
'<code>mkfs</code> détruit les données de la partition : vérifiez le nom du périphérique.',
'XFS ne peut pas être réduit avec <code>resize2fs</code> ; utilisez <code>xfs_growfs</code> pour agrandir.',
'Une erreur dans <code>/etc/fstab</code> peut empêcher le démarrage ; testez avec <code>mount -a</code>.',
'<code>df -h</code> peut afficher de l’espace libre alors que les inodes sont pleins : vérifiez <code>df -i</code>.',
'Ne montez pas un disque sur un dossier non vide sans masquer son contenu.'
]
},
{
id:'ch8', num:'08', title:'LVM et Stratis', sub:'Gérer le stockage flexible : volumes logiques, extension et thin provisioning.', source:'Ses 04 · Lab 08', color:'#7a63e8', minutes:40, icon:'🧱',
sections:[
{id:'ch8-s1', title:'Les trois couches LVM', html:`
<p><strong>LVM</strong> insère une couche logique entre les disques et les systèmes de fichiers :</p>
<ul>
<li><strong>PV</strong> (Physical Volume) : un disque ou une partition initialisée pour LVM.</li>
<li><strong>VG</strong> (Volume Group) : un pool de PV.</li>
<li><strong>LV</strong> (Logical Volume) : un volume découpé dans le VG, utilisé comme un disque classique.</li>
</ul>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>pvcreate /dev/sdb1
vgcreate vgdata /dev/sdb1
lvcreate -L 5G -n lvweb vgdata
mkfs.xfs /dev/vgdata/lvweb
mkdir -p /srv/web
mount /dev/vgdata/lvweb /srv/web</code></div>
<p>L’ordre est important : PV → VG → LV → système de fichiers → montage. Les chemins <code>/dev/vgdata/lvweb</code> et <code>/dev/mapper/vgdata-lvweb</code> désignent le même volume.</p>
`},
{id:'ch8-s2', title:'Inspecter et étendre', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>pvs
vgs
lvs
pvdisplay
vgdisplay
lvdisplay
vgextend vgdata /dev/sdc1
lvextend -L +5G /dev/vgdata/lvweb
lvextend -r -L +5G /dev/vgdata/lvweb</code></div>
<p><code>vgextend</code> ajoute un nouveau PV au VG ; l’espace devient disponible pour les LV. <code>lvextend -L +5G</code> agrandit le LV. L’option <code>-r</code> redimensionne aussi le système de fichiers quand c’est supporté.</p>
<p>Si le système de fichiers n’a pas été redimensionné : XFS → <code>xfs_growfs /srv/web</code> ; ext4 → <code>resize2fs /dev/vgdata/lvweb</code>. Vérifiez avec <code>df -h</code>.</p>
<div class="callout warn"><span class="callout-ico">⚠️</span><div>Réduire un LV est risqué, et XFS ne le supporte pas du tout. Sauvegardez avant toute opération destructive.</div></div>
`},
{id:'ch8-s3', title:'Snapshots et suppression', html:`
<p>Un snapshot LVM est une copie instantanée copy-on-write. Il sert à sauvegarder avant une mise à jour ou à tester une modification. Il nécessite de l’espace libre dans le VG.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>lvcreate -L 2G -s -n lvweb_snap /dev/vgdata/lvweb
lvs
lvremove /dev/vgdata/lvweb_snap
vgremove vgdata
pvremove /dev/sdb1</code></div>
<p>L’ordre de suppression est l’inverse : LV → VG → PV. <code>lvremove</code> exige que le LV ne soit pas monté. <code>vgremove</code> refuse si des LV existent encore. <code>pvremove</code> efface les métadonnées LVM du PV.</p>
`},
{id:'ch8-s4', title:'Stratis : le stockage simplifié', html:`
<p><strong>Stratis</strong> est un gestionnaire de stockage local basé sur LVM et XFS, avec thin provisioning et snapshots. Le démon <code>stratisd</code> doit être actif.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>systemctl enable --now stratisd
stratis pool create pool1 /dev/sdb
stratis pool add-data pool1 /dev/sdc
stratis blockdev list
stratis filesystem create pool1 fs1
stratis filesystem list
mkdir -p /srv/stratis
mount /dev/stratis/pool1/fs1 /srv/stratis</code></div>
<p>Le chemin de montage est <code>/dev/stratis/pool/filesystem</code>. Pour un montage au boot, utilisez l’UUID de Stratis et <code>x-systemd.requires=stratisd.service</code> dans fstab :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>UUID=... /srv/stratis xfs defaults,x-systemd.requires=stratisd.service 0 0</code></div>
<p><code>stratis pool add-cache</code> ajoute un périphérique de cache (SSD) à un pool. Les snapshots se créent avec <code>stratis filesystem snapshot</code>.</p>
`},
{id:'ch8-s5', title:'Choisir LVM ou Stratis', html:`
<div class="table-wrap"><table><thead><tr><th>Critère</th><th>LVM classique</th><th>Stratis</th></tr></thead><tbody>
<tr><td>Contrôle</td><td>Très fin (PV/VG/LV)</td><td>Simplifié (pool/filesystem)</td></tr>
<tr><td>Thin provisioning</td><td>Possible mais manuel</td><td>Natif</td></tr>
<tr><td>Snapshots</td><td>LVM snapshots</td><td>Snapshots Stratis</td></tr>
<tr><td>Administration</td><td>Plus de commandes</td><td>Plus simple</td></tr>
<tr><td>Cas typique</td><td>Serveur classique, besoin de contrôle</td><td>Poste/stockage local simplifié</td></tr>
</tbody></table></div>
<p>Les deux reposent sur XFS. Dans un QCM, retenez surtout l’ordre LVM, l’extension avec <code>-r</code>/<code>xfs_growfs</code>, et l’exigence <code>stratisd</code> pour Stratis.</p>
<div class="callout exam"><span class="callout-ico">🎯</span><div>Question type : « Comment agrandir un LV XFS de 5 Go ? » → <code>lvextend -r -L +5G /dev/vg/lv</code> ou <code>lvextend -L +5G</code> puis <code>xfs_growfs /point</code>.</div></div>
`}
],
key:[
'LVM : PV → VG → LV → mkfs → mount.',
'pvs/vgs/lvs et pvdisplay/vgdisplay/lvdisplay pour inspecter.',
'vgextend ajoute un PV au VG ; lvextend agrandit un LV.',
'XFS s’agrandit avec xfs_growfs, ne se réduit pas.',
'L’ordre de suppression : lvremove → vgremove → pvremove.',
'Stratis : stratisd, pool, filesystem ; mount /dev/stratis/pool/fs.',
'fstab Stratis : x-systemd.requires=stratisd.service.'
],
cmds:[
{c:'pvcreate /dev/sdb1',d:'Initialise un PV.'},
{c:'vgcreate vgdata /dev/sdb1',d:'Crée un VG.'},
{c:'lvcreate -L 5G -n lvweb vgdata',d:'Crée un LV de 5 Go.'},
{c:'vgextend vgdata /dev/sdc1',d:'Étend le VG.'},
{c:'lvextend -r -L +5G /dev/vgdata/lvweb',d:'Agrandit LV + FS.'},
{c:'xfs_growfs /srv/web',d:'Agrandit le FS XFS.'},
{c:'resize2fs /dev/vg/lv',d:'Agrandit le FS ext4.'},
{c:'lvs',d:'Liste les volumes logiques.'},
{c:'stratisd',d:'Démon Stratis (systemctl).'},
{c:'stratis pool create pool1 /dev/sdb',d:'Crée un pool Stratis.'},
{c:'stratis filesystem create pool1 fs1',d:'Crée un FS Stratis.'}
],
traps:[
'<code>lvextend</code> seul n’agrandit pas toujours le système de fichiers : utilisez <code>-r</code> ou la commande FS.',
'XFS ne peut pas être réduit ; <code>resize2fs</code> ne s’applique pas à XFS.',
'<code>lvremove</code> échoue si le LV est monté : démontez d’abord.',
'Supprimer le VG avant les LV échoue ; respectez l’ordre inverse.',
'Stratis sans <code>stratisd</code> ne monte pas au démarrage.'
]
}
]);
