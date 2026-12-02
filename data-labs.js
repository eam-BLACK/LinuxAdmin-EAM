/* ===== Linux Admin-EAM — Labs corrigés (français) ===== */
window.LABS = [
{
id:'lab01', num:'LAB 01', title:'Naviguer et manipuler des fichiers', objective:'Se repérer dans l’arborescence, créer une structure de travail et rechercher des fichiers.', source:'Ses 01 · Shell', level:'Débutant', time:'20 min', color:'#159a8c',
steps:[
{t:'Préparer un espace de travail', html:`<p>Créez un dossier de travail dans votre home et vérifiez votre position.</p><div class="cmd"><code>pwd
mkdir -p ~/lab01/{docs,logs,backup}
cd ~/lab01
ls -la</code></div>`},
{t:'Créer et copier des fichiers', html:`<p>Créez deux fichiers, copiez-en un et renommez l’autre.</p><div class="cmd"><code>touch docs/notes.txt logs/app.log
cp docs/notes.txt backup/notes.bak
mv logs/app.log logs/app-old.log
find . -type f</code></div>`},
{t:'Chercher dans le contenu', html:`<p>Ajoutez une ligne puis recherchez-la avec grep.</p><div class="cmd"><code>echo "RHEL 10 administration" &gt; docs/notes.txt
grep -r "RHEL" .
grep -n "administration" docs/notes.txt</code></div>`},
{t:'Créer un lien symbolique', html:`<p>Créez un raccourci vers le fichier de notes et vérifiez-le.</p><div class="cmd"><code>ln -s docs/notes.txt notes-lien
ls -l notes-lien
readlink notes-lien</code></div>`}
],
result:['Le dossier ~/lab01 contient docs/, logs/ et backup/.','Le fichier notes.txt est retrouvé par grep.','notes-lien pointe vers docs/notes.txt.'],
cmds:['pwd','ls -la','mkdir -p','cp','mv','find . -type f','grep -r','ln -s','readlink']
},
{
id:'lab02', num:'LAB 02', title:'Comptes et groupes', objective:'Créer un utilisateur, un groupe, ajouter un membre et vérifier les droits.', source:'Ses 02 · Utilisateurs', level:'Débutant', time:'20 min', color:'#7a63e8',
steps:[
{t:'Créer le groupe et l’utilisateur', html:`<div class="cmd"><code>sudo groupadd devs
sudo useradd -m -s /bin/bash -G devs ali
sudo passwd ali
id ali</code></div>`},
{t:'Ajouter un second utilisateur', html:`<p>Ajoutez un deuxième compte au groupe sans écraser ses groupes existants.</p><div class="cmd"><code>sudo useradd -m -s /bin/bash sara
sudo usermod -aG devs sara
groups sara</code></div>`},
{t:'Tester le groupe', html:`<p>Créez un fichier appartenant au groupe devs, en mode 640, puis vérifiez l’accès.</p><div class="cmd"><code>sudo mkdir /srv/devs
sudo chgrp devs /srv/devs
sudo chmod 750 /srv/devs
sudo -u ali touch /srv/devs/rapport.txt
ls -l /srv/devs</code></div>`},
{t:'Vérifier les politiques', html:`<div class="cmd"><code>sudo chage -l ali
sudo passwd -S ali
getent group devs</code></div>`}
],
result:['ali et sara appartiennent au groupe devs.','Le dossier /srv/devs est accessible aux membres du groupe.','Les informations d’expiration sont visibles avec chage -l.'],
cmds:['groupadd','useradd -m','usermod -aG','passwd','id','groups','chgrp','chmod 750','chage -l']
},
{
id:'lab03', num:'LAB 03', title:'Permissions, umask et ACL', objective:'Calculer des permissions, poser un SGID et ajouter une ACL.', source:'Ses 02 · Lab 03', level:'Intermédiaire', time:'25 min', color:'#e07b3c',
steps:[
{t:'Créer un dossier d’équipe', html:`<div class="cmd"><code>sudo groupadd projet
sudo mkdir -p /srv/projet
sudo chgrp projet /srv/projet
sudo chmod 2770 /srv/projet
ls -ld /srv/projet</code></div>`},
{t:'Tester l’héritage du groupe', html:`<p>Créez un fichier dans le dossier : son groupe doit être projet grâce au SGID.</p><div class="cmd"><code>sudo -u ali touch /srv/projet/note.txt
ls -l /srv/projet/note.txt</code></div>`},
{t:'Ajouter une ACL', html:`<p>Donnez à sara un droit de lecture/écriture sans changer le groupe.</p><div class="cmd"><code>sudo setfacl -m u:sara:rw /srv/projet/note.txt
getfacl /srv/projet/note.txt
sudo -u sara sh -c 'echo test &gt;&gt; /srv/projet/note.txt'</code></div>`},
{t:'Vérifier le umask', html:`<div class="cmd"><code>umask
umask 027
touch fichier-027
mkdir dossier-027
ls -ld fichier-027 dossier-027</code></div>`}
],
result:['Le dossier /srv/projet a le bit SGID (2770).','Les nouveaux fichiers héritent du groupe projet.','L’ACL de sara est visible avec getfacl.','Avec umask 027 : fichier 640, dossier 750.'],
cmds:['chmod 2770','chgrp','setfacl -m','getfacl','umask 027','ls -ld']
},
{
id:'lab04', num:'LAB 04', title:'Processus et signaux', objective:'Observer, suspendre, reprendre et arrêter un processus proprement.', source:'Ses 02 · Processus', level:'Intermédiaire', time:'20 min', color:'#d9534f',
steps:[
{t:'Lancer un processus long', html:`<div class="cmd"><code>sleep 300 &amp;
jobs
ps -ef | grep sleep</code></div>`},
{t:'Suspendre et reprendre', html:`<p>Ramenez la tâche au premier plan, suspendez-la avec Ctrl+Z, puis relancez-la en arrière-plan.</p><div class="cmd"><code>fg %1
<span class="cmt"># Ctrl+Z</span>
bg %1
jobs</code></div>`},
{t:'Envoyer SIGTERM puis SIGKILL', html:`<div class="cmd"><code>pkill -15 -f "sleep 300"
pgrep -af sleep
pkill -9 -f "sleep 300"</code></div><p>Commencez toujours par SIGTERM (15). SIGKILL (9) ne permet aucune sauvegarde.</p>`},
{t:'Priorités', html:`<div class="cmd"><code>nice -n 10 sleep 60 &amp;
ps -o pid,ni,cmd -C sleep
renice 5 -p $(pgrep -n sleep)</code></div>`}
],
result:['La tâche sleep apparaît dans jobs puis disparaît après l’arrêt.','SIGTERM est envoyé avant SIGKILL.','La priorité nice est visible dans ps.'],
cmds:['sleep 300 &','jobs','fg %1','bg %1','pkill -15','pkill -9','ps -o pid,ni,cmd','renice']
},
{
id:'lab05', num:'LAB 05', title:'Services systemd', objective:'Gérer un service, changer la cible par défaut et analyser le démarrage.', source:'Ses 03a · systemd', level:'Intermédiaire', time:'25 min', color:'#2d7dd2',
steps:[
{t:'Observer un service', html:`<div class="cmd"><code>systemctl status sshd
systemctl is-enabled sshd
systemctl is-active sshd</code></div>`},
{t:'Activer et démarrer', html:`<div class="cmd"><code>sudo systemctl enable --now httpd
systemctl status httpd
sudo systemctl restart httpd</code></div>`},
{t:'Créer un service simple', html:`<p>Créez un service qui écrit une ligne dans le journal, puis activez-le.</p><div class="cmd"><code>sudo tee /etc/systemd/system/demo.service &gt; /dev/null &lt;&lt;'EOF'
[Unit]
Description=Demo EAM
[Service]
ExecStart=/bin/bash -c 'echo demo OK; sleep 5'
[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now demo
systemctl status demo</code></div>`},
{t:'Analyser le boot', html:`<div class="cmd"><code>systemctl get-default
systemd-analyze
systemd-analyze blame | head
journalctl -u demo -b</code></div>`}
],
result:['sshd est actif et activé au démarrage.','httpd est démarré et activé.','demo.service est chargé et son journal est visible.','La cible par défaut est affichée.'],
cmds:['systemctl status','systemctl enable --now','systemctl daemon-reload','systemctl get-default','systemd-analyze blame','journalctl -u']
},
{
id:'lab06', num:'LAB 06', title:'Paquets RPM et DNF', objective:'Interroger, installer et vérifier un paquet avec RPM et DNF.', source:'Ses 03b · RPM/DNF', level:'Intermédiaire', time:'25 min', color:'#159a8c',
steps:[
{t:'Interroger un paquet installé', html:`<div class="cmd"><code>rpm -q openssh-server
rpm -qi openssh-server
rpm -ql openssh-server | head
rpm -qf /etc/ssh/sshd_config</code></div>`},
{t:'Chercher et installer', html:`<div class="cmd"><code>dnf search httpd
dnf info httpd
sudo dnf install -y httpd
dnf list installed httpd</code></div>`},
{t:'Vérifier l’intégrité', html:`<div class="cmd"><code>rpm -V openssh-server
rpm -qc openssh-server
dnf provides /usr/sbin/httpd</code></div>`},
{t:'Historique et dépôts', html:`<div class="cmd"><code>dnf repolist
dnf history | head
sudo dnf remove -y httpd</code></div>`}
],
result:['openssh-server est installé et ses fichiers sont listés.','httpd est installé puis supprimé.','rpm -V ne signale pas d’altération (ou liste les fichiers modifiés).','Les dépôts actifs sont visibles.'],
cmds:['rpm -qi','rpm -ql','rpm -qf','rpm -V','dnf search','dnf info','dnf install','dnf provides','dnf history','dnf remove']
},
{
id:'lab07', num:'LAB 07', title:'Partition, système de fichiers et swap', objective:'Créer une partition, la formater, la monter et ajouter du swap.', source:'Ses 04 · Disques', level:'Avancé', time:'30 min', color:'#e07b3c',
steps:[
{t:'Identifier le disque', html:`<div class="cmd"><code>lsblk
sudo fdisk -l
sudo parted -l</code></div><p>Dans un lab, utilisez un disque dédié (ex. /dev/sdb). Ne touchez jamais au disque système.</p>`},
{t:'Créer une partition', html:`<div class="cmd"><code>sudo parted /dev/sdb --script mklabel gpt
sudo parted /dev/sdb --script mkpart primary xfs 1MiB 2GiB
sudo partprobe /dev/sdb
lsblk /dev/sdb</code></div>`},
{t:'Formater et monter', html:`<div class="cmd"><code>sudo mkfs.xfs /dev/sdb1
sudo mkdir -p /data
sudo mount /dev/sdb1 /data
df -h /data
sudo blkid /dev/sdb1</code></div>`},
{t:'Créer un fichier swap', html:`<div class="cmd"><code>sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
swapon --show
free -h</code></div>`}
],
result:['/dev/sdb1 est une partition GPT formatée en XFS.','/data est monté et visible dans df -h.','Le swap de 1 Go est actif.','L’UUID de la partition est affiché par blkid.'],
cmds:['lsblk','parted mklabel gpt','parted mkpart','mkfs.xfs','mount','blkid','fallocate','mkswap','swapon --show']
},
{
id:'lab08', num:'LAB 08', title:'Volume LVM et extension', objective:'Créer un PV, un VG, un LV, puis agrandir le volume et le système de fichiers.', source:'Ses 04 · LVM', level:'Avancé', time:'30 min', color:'#7a63e8',
steps:[
{t:'Préparer le stockage', html:`<div class="cmd"><code>sudo pvcreate /dev/sdb1
sudo vgcreate vgdata /dev/sdb1
sudo lvcreate -L 2G -n lvweb vgdata
sudo mkfs.xfs /dev/vgdata/lvweb
sudo mkdir -p /srv/web
sudo mount /dev/vgdata/lvweb /srv/web</code></div>`},
{t:'Vérifier les trois couches', html:`<div class="cmd"><code>sudo pvs
sudo vgs
sudo lvs
df -h /srv/web</code></div>`},
{t:'Étendre le LV et le FS', html:`<div class="cmd"><code>sudo lvextend -r -L +1G /dev/vgdata/lvweb
df -h /srv/web
sudo xfs_growfs /srv/web</code></div>`},
{t:'Stratis (si disponible)', html:`<div class="cmd"><code>sudo systemctl enable --now stratisd
sudo stratis pool create pool1 /dev/sdc
sudo stratis filesystem create pool1 fs1
sudo stratis filesystem list
sudo mount /dev/stratis/pool1/fs1 /srv/web</code></div>`}
],
result:['Le LV lvweb est créé dans le VG vgdata.','/srv/web est monté en XFS.','Après extension, df -h affiche 3 Go environ.','Stratis affiche le pool et le filesystem si le lab le permet.'],
cmds:['pvcreate','vgcreate','lvcreate -L','mkfs.xfs','lvextend -r','xfs_growfs','pvs','vgs','lvs','stratis filesystem list']
},
{
id:'lab09', num:'LAB 09', title:'Configuration réseau avec nmcli', objective:'Lire l’état réseau, configurer une IP statique et vérifier la connectivité.', source:'Ses 05 · Labs 10-11', level:'Intermédiaire', time:'25 min', color:'#2d7dd2',
steps:[
{t:'État des interfaces', html:`<div class="cmd"><code>ip -br a
ip route
nmcli device status
nmcli connection show</code></div>`},
{t:'Configurer une IP statique', html:`<div class="cmd"><code>sudo nmcli connection modify "Wired connection 1" \
  ipv4.method manual \
  ipv4.addresses 192.168.10.50/24 \
  ipv4.gateway 192.168.10.1 \
  ipv4.dns "192.168.10.1 1.1.1.1"
sudo nmcli connection up "Wired connection 1"
ip -br a</code></div>`},
{t:'Vérifier DNS et route', html:`<div class="cmd"><code>ip route
cat /etc/resolv.conf
getent hosts server1
ping -c 3 192.168.10.1</code></div>`},
{t:'Ouvrir un service dans firewalld', html:`<div class="cmd"><code>sudo firewall-cmd --add-service=http --permanent
sudo firewall-cmd --reload
sudo firewall-cmd --list-services
ss -tulpn | grep :80</code></div>`}
],
result:['L’interface possède l’adresse 192.168.10.50/24.','La route par défaut pointe vers 192.168.10.1.','Le DNS répond pour le nom testé.','Le service http est autorisé dans firewalld.'],
cmds:['ip -br a','ip route','nmcli device status','nmcli con mod','nmcli con up','getent hosts','firewall-cmd --add-service','firewall-cmd --reload','ss -tulpn']
},
{
id:'lab10', num:'LAB 10', title:'Journaux et synchronisation du temps', objective:'Filtrer journald, vérifier rsyslog, configurer le timezone et chrony.', source:'Ses 05 · Logs', level:'Intermédiaire', time:'25 min', color:'#d9534f',
steps:[
{t:'Explorer le journal', html:`<div class="cmd"><code>journalctl -b -p err
journalctl -u sshd -b
journalctl --since "1 hour ago"
journalctl --disk-usage</code></div>`},
{t:'Tester rsyslog', html:`<div class="cmd"><code>logger "test EAM"
sudo tail -n 5 /var/log/messages
dmesg -T | tail</code></div>`},
{t:'Configurer le temps', html:`<div class="cmd"><code>timedatectl
sudo timedatectl set-timezone Africa/Casablanca
timedatectl
sudo timedatectl set-ntp true</code></div>`},
{t:'Vérifier chrony', html:`<div class="cmd"><code>systemctl status chronyd
chronyc sources -v
chronyc tracking</code></div>`}
],
result:['Les erreurs du boot courant sont affichées.','Le message test EAM apparaît dans /var/log/messages.','La timezone est Africa/Casablanca.','chronyd est actif et ses sources sont visibles.'],
cmds:['journalctl -b -p err','journalctl -u sshd','logger','tail /var/log/messages','timedatectl','set-timezone','set-ntp','chronyc sources -v','chronyc tracking']
},
{
id:'lab11', num:'LAB 11', title:'SSH, archive et sauvegarde rsync', objective:'Configurer une clé SSH, créer une archive et synchroniser un dossier.', source:'Ses 05 · SSH/tar/rsync', level:'Avancé', time:'30 min', color:'#159a8c',
steps:[
{t:'Créer une clé SSH', html:`<div class="cmd"><code>ssh-keygen -t ed25519 -C "ali@poste"
ssh-copy-id ali@server1
ssh ali@server1
ls -la ~/.ssh</code></div>`},
{t:'Créer et vérifier une archive', html:`<div class="cmd"><code>tar -czvf /tmp/etc-backup.tar.gz /etc
tar -tzvf /tmp/etc-backup.tar.gz | head
mkdir -p /tmp/restore
tar -xzvf /tmp/etc-backup.tar.gz -C /tmp/restore</code></div>`},
{t:'Synchroniser avec rsync', html:`<div class="cmd"><code>mkdir -p /tmp/source /tmp/dest
echo "donnée" &gt; /tmp/source/fichier.txt
rsync -av /tmp/source/ /tmp/dest/
rsync -avn --delete /tmp/source/ /tmp/dest/</code></div>`},
{t:'Tester la configuration SSH', html:`<div class="cmd"><code>sudo sshd -t
sudo systemctl reload sshd
ssh -v ali@server1</code></div>`}
],
result:['La clé publique est présente dans authorized_keys.','L’archive contient les fichiers de /etc et s’extrait dans /tmp/restore.','rsync copie le contenu de source vers dest.','sshd -t ne signale aucune erreur.'],
cmds:['ssh-keygen -t ed25519','ssh-copy-id','ssh','tar -czvf','tar -tzvf','tar -xzvf -C','rsync -av','rsync -avn --delete','sshd -t']
}
];
