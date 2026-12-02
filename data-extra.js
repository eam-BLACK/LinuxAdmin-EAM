/* ===== Linux Admin-EAM — Plan, mémo, nombres et glossaire (français) ===== */
window.STUDY_PLAN = [
{d:'Jour 1', t:'Les bases', s:'Shell, fichiers et utilisateurs (ch1, ch2)'},
{d:'Jour 2', t:'Permissions', s:'chmod, umask, SUID/SGID/Sticky + Lab 03'},
{d:'Jour 3', t:'Processus', s:'ps/top, signaux, nice + Labs 04'},
{d:'Jour 4', t:'systemd', s:'services, cibles, reset du mot de passe root + Lab 05'},
{d:'Jour 5', t:'Paquets et stockage', s:'RPM/DNF + partitions/swap + LVM/Stratis'},
{d:'Jour 6', t:'Réseau et fichiers', s:'nmcli + SSH/tar/rsync + journaux'},
{d:'Jour 7', t:'Examen', s:'QCM complet + sujet type + relecture des erreurs'}
];

window.MEMO = [
{id:'m-files', title:'Fichiers et Shell', icon:'📁', rows:[
['pwd','Répertoire courant'],['ls -la','Tous les fichiers + détails'],['cd -','Revenir au dossier précédent'],
['mkdir -p a/b','Créer des dossiers imbriqués'],['cp -r src dst','Copier un dossier'],['mv old new','Déplacer/renommer'],
['rm -r dir','Supprimer un dossier'],['ln -s cible lien','Créer un lien symbolique'],['find / -name "*.conf"','Chercher par nom'],
['grep -r "texte" .','Chercher dans le contenu'],['tail -f log','Suivre un journal'],['wc -l fichier','Compter les lignes'],
['file x','Type du fichier'],['du -sh dir','Taille d’un dossier'],['df -h','Espace des systèmes de fichiers']
], notes:['<code>&gt;</code> écrase, <code>&gt;&gt;</code> ajoute, <code>2&gt;</code> redirige les erreurs.','Un lien physique partage le même inode ; un lien symbolique casse si la cible est supprimée.']},
{id:'m-perm', title:'Permissions', icon:'🔐', rows:[
['chmod 755 fichier','rwxr-xr-x'],['chmod 644 fichier','rw-r--r--'],['chmod 600 fichier','rw-------'],
['chmod u+x fichier','Ajoute x au propriétaire'],['chmod go-rw fichier','Retire rw au groupe et aux autres'],
['chmod -R g+rwX dir','Récursif avec X pour les dossiers'],['chown user:group fichier','Propriétaire et groupe'],
['chgrp group fichier','Groupe uniquement'],['umask','Affiche le masque'],['umask 027','Définit le masque'],
['chmod 2770 dir','SGID + rwxrwx---'],['chmod 1777 dir','Sticky + rwxrwxrwx'],
['getfacl fichier','Affiche les ACL'],['setfacl -m u:user:rw fichier','Ajoute une ACL']
], notes:['r=4, w=2, x=1. Fichier : base 666 ; dossier : base 777.','SUID=4, SGID=2, Sticky=1.']},
{id:'m-users', title:'Utilisateurs', icon:'👥', rows:[
['useradd -m -s /bin/bash user','Créer un utilisateur'],['passwd user','Définir le mot de passe'],
['usermod -aG group user','Ajouter à un groupe'],['userdel -r user','Supprimer avec le home'],
['groupadd -g 30000 ops','Créer un groupe avec GID'],['gpasswd -a user group','Ajouter un membre'],
['id user','UID/GID/groupes'],['chage -l user','Politique d’expiration'],
['chage -M 90 user','Durée maximale'],['chage -d 0 user','Forcer le changement'],
['visudo -c','Vérifie sudoers'],['sudo -l','Mes droits sudo']
], notes:['root = UID 0. Les hashes sont dans <code>/etc/shadow</code>.','<code>usermod -G</code> sans <code>-a</code> remplace les groupes secondaires.']},
{id:'m-proc', title:'Processus', icon:'⚙️', rows:[
['ps aux','Tous les processus'],['ps -ef','Format System V'],['top','Suivi en temps réel'],
['pgrep -l nom','PID par nom'],['kill -15 PID','SIGTERM'],['kill -9 PID','SIGKILL'],
['pkill -u bob','Processus d’un utilisateur'],['killall nom','Par nom'],['jobs','Tâches du shell'],
['fg %1','Ramène au premier plan'],['bg %1','Poursuit en arrière-plan'],['nice -n 10 cmd','Basse priorité'],
['renice -n 5 -p PID','Change la priorité'],['uptime','Load average']
], notes:['nice : -20 prioritaire, 19 basse priorité.','Ctrl+Z suspend, Ctrl+C envoie SIGINT. SIGKILL ne peut pas être intercepté.']},
{id:'m-systemd', title:'systemd', icon:'🚀', rows:[
['systemctl status svc','État du service'],['systemctl start svc','Démarre maintenant'],['systemctl stop svc','Arrête'],
['systemctl restart svc','Nouveau PID'],['systemctl reload svc','Même PID'],['systemctl enable svc','Active au démarrage'],
['systemctl enable --now svc','Active + démarre'],['systemctl disable svc','Désactive'],
['systemctl mask svc','Blocage total'],['systemctl --failed','Unités en échec'],
['systemctl get-default','Cible actuelle'],['systemctl set-default multi-user.target','Change la cible'],
['journalctl -u svc','Journal du service']
], notes:['multi-user=3, graphical=5, rescue=1, emergency=S.','Reset root : rd.break → remount rw /sysroot → chroot → passwd → touch /.autorelabel.']},
{id:'m-pkg', title:'RPM et DNF', icon:'📦', rows:[
['rpm -qa','Tous les paquets'],['rpm -qi pkg','Informations'],['rpm -ql pkg','Fichiers'],
['rpm -qc pkg','Fichiers de configuration'],['rpm -qf fichier','Paquet propriétaire'],['rpm -ivh pkg.rpm','Installe'],
['rpm -Uvh pkg.rpm','Met à jour/installe'],['rpm -e pkg','Supprime'],['dnf install pkg','Installe avec dépendances'],
['dnf remove pkg','Supprime'],['dnf update','Met à jour'],['dnf provides fichier','Paquet fournisseur'],
['dnf history','Historique'],['dnf history undo N','Annule'],['dnf module list','Modules/streams'],
['subscription-manager register','Enregistre RHEL']
], notes:['rpm ne résout pas les dépendances ; dnf le fait.','Les dépôts sont dans <code>/etc/yum.repos.d</code>.']},
{id:'m-storage', title:'Stockage et LVM', icon:'💽', rows:[
['lsblk -f','Disques et FS'],['parted /dev/vdb','Partitionnement'],['parted -s /dev/vdb mklabel gpt','Table GPT'],
['parted -s /dev/vdb mkpart primary xfs 1MiB 1GiB','Crée une partition'],['mkfs.xfs /dev/vdb1','Formate en XFS'],
['mkfs.ext4 /dev/vdb2','Formate en ext4'],['mount /dev/vdb1 /mnt/data','Monte'],['blkid','UUID'],
['mount -a','Monte tout fstab'],['mkswap /dev/vdb3','Prépare le swap'],['swapon /dev/vdb3','Active le swap'],
['pvcreate /dev/vdb1','PV'],['vgcreate vgdata /dev/vdb1','VG'],['lvcreate -n lv1 -L 1G vgdata','LV'],
['lvextend -L +300M /dev/vgdata/lv1','Agrandit le LV'],['xfs_growfs /mnt/data','Agrandit XFS']
], notes:['XFS ne peut pas être réduit. fstab : périphérique, point de montage, type, options, dump, pass.','LVM : PV → VG → LV → mkfs → mount.']},
{id:'m-net', title:'Réseau', icon:'🌐', rows:[
['nmcli device status','Interfaces'],['nmcli connection show','Connexions'],
['nmcli con up lab','Active un profil'],['nmcli con mod lab ipv4.addresses 192.168.10.20/24','Adresse'],
['nmcli con mod lab +ipv4.addresses 10.0.1.1/24','Ajoute une adresse'],['ip addr','Adresses'],
['ip route','Routes'],['ping -c 4 host','Teste la connectivité'],['ss -tulpn','Ports en écoute'],
['dig domaine','Requête DNS'],['getent hosts nom','Résolution NSS'],['hostnamectl set-hostname nom','Nom d’hôte'],
['/etc/hosts','Résolution locale'],['/etc/resolv.conf','Serveurs DNS']
], notes:['<code>nmcli con mod</code> modifie le profil ; <code>con up</code> l’applique.','/24 offre 254 adresses utilisables.']},
{id:'m-ssh', title:'SSH et archives', icon:'🔑', rows:[
['ssh user@host','Se connecter'],['ssh user@host cmd','Exécute à distance'],['ssh-keygen -t ed25519','Génère une clé'],
['ssh-copy-id user@host','Copie la clé publique'],['chmod 600 ~/.ssh/id_ed25519','Protège la clé privée'],
['ssh-add clé','Ajoute à l’agent'],['sshd -t','Vérifie sshd'],['systemctl reload sshd','Recharge la configuration'],
['tar -czf a.tar.gz dir','Crée une archive gzip'],['tar -tzf a.tar.gz','Affiche le contenu'],['tar -xzf a.tar.gz -C /tmp','Extrait'],
['rsync -av src/ dst/','Synchronise'],['rsync -avn src/ dst/','Simulation'],['rsync -av --delete src/ dst/','Miroir exact']
], notes:['.ssh = 700, clé privée = 600, authorized_keys = 600.','Le slash final de la source copie le contenu, pas le dossier.']},
{id:'m-logs', title:'Journaux et temps', icon:'🕵️', rows:[
['journalctl','Tous les journaux'],['journalctl -f','Suivi en direct'],['journalctl -u svc','Journal d’un service'],
['journalctl -p err','Erreurs'],['journalctl -b','Boot courant'],['journalctl -b -1','Boot précédent'],
['journalctl --since "1 hour ago"','Depuis une heure'],['journalctl --vacuum-time=7d','Purge'],
['logger "msg"','Écrit un message'],['logrotate -d conf','Simulation'],['timedatectl','Heure et fuseau'],
['timedatectl set-timezone Africa/Casablanca','Change le fuseau'],['timedatectl set-ntp true','Active NTP'],
['chronyc sources','Sources NTP'],['tail -f /var/log/secure','SSH/sudo']
], notes:['journald est volatile par défaut ; <code>Storage=persistent</code> conserve les journaux.','NTP = UDP 123. rsyslog écrit dans /var/log.']}
];

window.NUMBERS = [
{n:'755', t:'dossiers et commandes'},{n:'644', t:'fichiers ordinaires'},{n:'600', t:'clés et fichiers privés'},{n:'640', t:'fichier lisible par le groupe'},
{n:'2770', t:'dossier SGID partagé'},{n:'1777', t:'Sticky /tmp'},{n:'-20', t:'nice le plus prioritaire'},{n:'19', t:'nice le moins prioritaire'},
{n:'9', t:'SIGKILL'},{n:'15', t:'SIGTERM'},{n:'4', t:'partitions primaires MBR'},{n:'128', t:'partitions GPT'},
{n:'4 MiB', t:'PE par défaut'},{n:'22', t:'SSH'},{n:'123', t:'NTP/UDP'},{n:'53', t:'DNS'}
];

window.COMPARE = [
['enable','active au démarrage','start','démarre maintenant'],
['restart','arrête puis relance (nouveau PID)','reload','relit la configuration (même PID)'],
['rpm','paquet local, sans résolution','dnf','dépôts + dépendances + historique'],
['MBR','4 primaires, jusqu’à 2 Tio','GPT','128 partitions, plus grand, en-tête de secours'],
['XFS','par défaut, ne peut pas être réduit','ext4','peut être agrandi et réduit sous conditions'],
['lien physique','même inode, survit à la suppression','lien symbolique','chemin, casse si la cible disparaît'],
['SIGTERM','arrêt propre (15)','SIGKILL','arrêt immédiat (9)'],
['su -','environnement complet du nouvel utilisateur','su','conserve l’environnement courant'],
['df','espace du système de fichiers','du','taille des fichiers et dossiers'],
['nmcli con mod','modifie la configuration','nmcli con up','applique la configuration'],
['Stratis','pool et snapshots simples','LVM','PV/VG/LV flexible'],
['journalctl','journaux centralisés par systemd','rsyslog','fichiers traditionnels de /var/log']
];

window.FLASHCARDS = [
{ch:'ch1', q:'Pourquoi <code>/proc</code> n’est-il pas un vrai dossier de fichiers ?', a:'C’est une interface virtuelle qui expose l’état du noyau et des processus ; elle ne occupe pas d’espace disque.'},
{ch:'ch1', q:'Différence entre <code>&gt;</code> et <code>&gt;&gt;</code> ?', a:'<code>&gt;</code> écrase le fichier ; <code>&gt;&gt;</code> ajoute à la fin.'},
{ch:'ch1', q:'Lien physique ou symbolique : lequel casse si la cible est supprimée ?', a:'Le lien symbolique. Le lien physique partage le même inode et survit.'},
{ch:'ch1', q:'Que fait <code>grep -r "mot" /etc</code> ?', a:'Il cherche « mot » dans le contenu de tous les fichiers de /etc, récursivement.'},
{ch:'ch2', q:'Pourquoi <code>usermod -aG</code> et pas <code>-G</code> seul ?', a:'<code>-aG</code> ajoute aux groupes existants ; <code>-G</code> seul remplace la liste.'},
{ch:'ch2', q:'Où sont stockés les hashes des mots de passe ?', a:'Dans <code>/etc/shadow</code>, lisible uniquement par root.'},
{ch:'ch2', q:'Quel shell empêche une connexion interactive ?', a:'<code>/sbin/nologin</code> : le compte existe mais ne peut pas ouvrir de session.'},
{ch:'ch3', q:'umask 027 → fichier et dossier ?', a:'Fichier 640 (rw-r-----), dossier 750 (rwxr-x---).'},
{ch:'ch3', q:'Que fait le SUID ?', a:'Le programme s’exécute avec l’UID du propriétaire. Exemple : <code>/usr/bin/passwd</code>. Valeur 4.'},
{ch:'ch3', q:'À quoi sert le Sticky bit sur /tmp ?', a:'Seul le propriétaire du fichier (ou root) peut le supprimer. Valeur 1, permissions 1777.'},
{ch:'ch3', q:'Différence entre SGID sur un fichier et sur un dossier ?', a:'Sur un fichier, exécution avec le GID du groupe ; sur un dossier, héritage du groupe pour les nouveaux fichiers.'},
{ch:'ch4', q:'SIGKILL vs SIGTERM ?', a:'SIGKILL (9) tue immédiatement et ne peut pas être intercepté ; SIGTERM (15) demande un arrêt propre.'},
{ch:'ch4', q:'nice -20 ou 19, lequel est prioritaire ?', a:'-20 est la priorité la plus haute ; 19 la plus basse. La valeur par défaut est 0.'},
{ch:'ch4', q:'Load average 8 sur 4 CPU ?', a:'2 par CPU : le système est saturé. Vérifiez aussi si l’attente vient du CPU ou des I/O.'},
{ch:'ch4', q:'Que fait <code>bg %1</code> ?', a:'Il relance en arrière-plan la tâche 1 précédemment suspendue avec Ctrl+Z.'},
{ch:'ch5', q:'enable vs start ?', a:'enable active au démarrage ; start démarre maintenant. <code>enable --now</code> fait les deux.'},
{ch:'ch5', q:'restart vs reload ?', a:'restart crée un nouveau PID ; reload relit la configuration en conservant le PID, si le service le supporte.'},
{ch:'ch5', q:'Étapes du reset du mot de passe root ?', a:'GRUB → rd.break → remount rw /sysroot → chroot /sysroot → passwd → touch /.autorelabel → exit deux fois.'},
{ch:'ch5', q:'Que fait <code>systemctl mask svc</code> ?', a:'Il lie l’unité à /dev/null : elle ne peut plus être démarrée, même par dépendance.'},
{ch:'ch6', q:'rpm -qf vs rpm -ql ?', a:'<code>-qf fichier</code> donne le paquet propriétaire ; <code>-ql paquet</code> liste ses fichiers.'},
{ch:'ch6', q:'Pourquoi dnf est-il plus complet que rpm ?', a:'Il résout les dépendances, interroge les dépôts et conserve un historique des transactions.'},
{ch:'ch7', q:'MBR vs GPT ?', a:'MBR : 4 partitions primaires et 2 Tio maximum. GPT : 128 partitions, disques plus grands, en-tête de secours.'},
{ch:'ch7', q:'Les 6 champs de fstab ?', a:'Périphérique/UUID, point de montage, type de FS, options, dump, pass.'},
{ch:'ch7', q:'XFS peut-il être réduit ?', a:'Non. Il s’agrandit avec <code>xfs_growfs</code>. ext4 peut être réduit sous conditions.'},
{ch:'ch8', q:'Ordre de création LVM ?', a:'pvcreate → vgcreate → lvcreate → mkfs → mount.'},
{ch:'ch8', q:'<code>lvextend</code> suffit-il pour agrandir le FS ?', a:'Non : il agrandit le LV. Ajoutez <code>-r</code>, <code>xfs_growfs</code> ou <code>resize2fs</code>.'},
{ch:'ch9', q:'Que fait <code>+ipv4.addresses</code> avec nmcli ?', a:'Il ajoute une adresse supplémentaire sans supprimer la première. Sans +, la liste est remplacée.'},
{ch:'ch9', q:'ping par IP fonctionne, mais pas par nom ?', a:'Le problème vient du DNS, pas du routage. Vérifiez /etc/resolv.conf et la configuration nmcli.'},
{ch:'ch10', q:'Que fait <code>tar -tzf archive.tar.gz</code> ?', a:'Il affiche le contenu de l’archive sans l’extraire.'},
{ch:'ch10', q:'Pourquoi le slash final de <code>src/</code> avec rsync ?', a:'<code>src/</code> copie le contenu ; <code>src</code> copie le dossier lui-même dans la destination.'},
{ch:'ch10', q:'Permissions des fichiers SSH ?', a:'Clé privée 600, dossier .ssh 700, authorized_keys 600.'},
{ch:'ch11', q:'Où sont conservés les journaux persistants de journald ?', a:'Dans <code>/var/log/journal</code> avec <code>Storage=persistent</code> ; par défaut ils sont dans /run.'},
{ch:'ch11', q:'Que filtre <code>journalctl -p err</code> ?', a:'Les priorités de emerg (0) à err (3), pas seulement err.'},
{ch:'ch11', q:'Port et service NTP ?', a:'UDP 123, service chrony (chronyd). <code>chronyc sources</code> vérifie les sources.'}
];

window.EXAMPLE_IDS = ['q001','q003','q005','q013','q021','q024','q027','q032','q039','q041','q045','q052','q055','q063','q066','q071','q078','q090','q104','q117'];

window.GLOSSARY = [
['UID','Identifiant numérique de l’utilisateur ; root = 0'],
['GID','Identifiant numérique du groupe'],
['umask','Masque qui retire des permissions à la création'],
['SUID','Exécution avec les droits du propriétaire (4)'],
['SGID','Héritage du groupe du dossier ou exécution avec son groupe (2)'],
['Sticky','Protection contre la suppression dans les dossiers partagés (1)'],
['ACL','Liste de permissions étendues pour un utilisateur ou un groupe'],
['inode','Structure qui stocke les métadonnées d’un fichier, sans son nom'],
['PID','Identifiant d’un processus'],
['nice','Priorité de planification de -20 à 19'],
['SIGTERM','Signal d’arrêt propre (15)'],
['systemd','Gestionnaire de système et PID 1'],
['unité','Objet systemd : service, socket, target, mount…'],
['cible','Groupe d’unités, équivalent moderne des runlevels'],
['RPM','Format de paquet et base de données associée'],
['DNF','Gestionnaire de paquets moderne de RHEL'],
['PV/VG/LV','Les trois couches de LVM'],
['PE','Physical Extent, unité d’allocation d’un VG (4 Mio)'],
['Stratis','Gestionnaire de stockage basé sur LVM et XFS'],
['fstab','Fichier des montages permanents'],
['UUID','Identifiant stable d’un système de fichiers'],
['swap','Espace disque utilisé comme extension de mémoire'],
['CIDR','Notation du masque par nombre de bits (ex. /24)'],
['passerelle','Routeur par lequel sort le trafic'],
['DNS','Résolution des noms en adresses IP'],
['rsync','Outil de copie différentielle et de synchronisation'],
['tar','Outil d’archivage de plusieurs fichiers'],
['journald','Collecteur de journaux de systemd'],
['rsyslog','Système de journaux traditionnel écrivant dans /var/log'],
['logrotate','Rotation et compression des journaux'],
['NTP','Protocole de synchronisation du temps (UDP 123)'],
['SELinux','Couche de sécurité obligatoire de RHEL']
];
