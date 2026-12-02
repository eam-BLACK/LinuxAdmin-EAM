/* ===== Linux Admin-EAM — Cours 4 à 6 (français) ===== */
window.CHAPTERS = window.CHAPTERS.concat([
{
id:'ch4', num:'04', title:'Gestion des processus', sub:'Observer, prioriser, arrêter et suivre les processus.', source:'Ses 02 · Lab 04', color:'#d9534f', minutes:35, icon:'⚙️',
sections:[
{id:'ch4-s1', title:'Identifier un processus', html:`
<p>Un processus est un programme en cours d’exécution, identifié par un <strong>PID</strong> et rattaché à un utilisateur, un terminal, un état et une priorité. Le processus 1 est <strong>systemd</strong> (ou init) : il est le parent de tous les autres.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>ps aux               <span class="cmt"># tous les processus, format BSD</span>
ps -ef               <span class="cmt"># format UNIX complet</span>
ps -eo pid,ppid,user,stat,ni,cmd
pgrep -u ali sshd
pidof systemd</code></div>
<p>Colonnes utiles de <code>ps -ef</code> : <strong>UID</strong>, <strong>PID</strong>, <strong>PPID</strong> (parent), <strong>STIME</strong>, <strong>TTY</strong>, <strong>TIME</strong>, <strong>CMD</strong>. L’état <code>STAT</code> : <code>R</code> running, <code>S</code> sommeil interruptible, <code>D</code> sommeil non interruptible (souvent I/O), <code>T</code> arrêté, <code>Z</code> zombie, <code>+</code> en premier plan.</p>
`},
{id:'ch4-s2', title:'top, htop et charge', html:`
<p><code>top</code> affiche en temps réel les processus, le CPU, la mémoire et la charge. Touches utiles : <code>P</code> trier par CPU, <code>M</code> par mémoire, <code>k</code> tuer un PID, <code>q</code> quitter. <code>htop</code> est une version interactive plus lisible (si installée).</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>top -b -n 1 | head -20
uptime
cat /proc/loadavg
free -h
vmstat 1 5</code></div>
<p>La <strong>load average</strong> (1, 5, 15 min) n’est pas un pourcentage : c’est le nombre moyen de processus actifs ou en attente. Pour juger, comparez au nombre de CPU : <code>nproc</code>. Une charge de 2 sur 4 CPU est modérée ; 8 sur 4 CPU est saturé.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div>Une charge élevée avec un CPU faible indique souvent des attentes d’I/O (disque/NFS), visibles en état <code>D</code>.</div></div>
`},
{id:'ch4-s3', title:'Signaux et kill', html:`
<div class="table-wrap"><table><thead><tr><th>Signal</th><th>Numéro</th><th>Effet</th></tr></thead><tbody>
<tr><td>SIGHUP</td><td>1</td><td>Recharge la configuration (selon le programme).</td></tr>
<tr><td>SIGINT</td><td>2</td><td>Interruption clavier (Ctrl+C).</td></tr>
<tr><td>SIGKILL</td><td>9</td><td>Arrêt immédiat, non interceptable.</td></tr>
<tr><td>SIGTERM</td><td>15</td><td>Demande d’arrêt propre (par défaut).</td></tr>
<tr><td>SIGCONT</td><td>18</td><td>Reprend un processus arrêté.</td></tr>
<tr><td>SIGSTOP</td><td>19</td><td>Suspend, non interceptable.</td></tr>
<tr><td>SIGTSTP</td><td>20</td><td>Suspend via Ctrl+Z.</td></tr>
</tbody></table></div>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>kill 4242            <span class="cmt"># SIGTERM</span>
kill -9 4242         <span class="cmt"># SIGKILL</span>
kill -HUP 4242
pkill -u ali sleep
pkill -f "python script.py"
killall httpd</code></div>
<p>Commencez toujours par <strong>SIGTERM</strong> pour laisser le processus fermer ses fichiers proprement. <strong>SIGKILL</strong> ne doit être utilisé qu’en dernier recours : il peut laisser des fichiers verrouillés ou corrompus.</p>
`},
{id:'ch4-s4', title:'Tâches en arrière-plan', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>commande &amp;          <span class="cmt"># lance en arrière-plan</span>
jobs                <span class="cmt"># liste les tâches du shell</span>
Ctrl+Z              <span class="cmt"># suspend la tâche au premier plan</span>
bg %1               <span class="cmt"># reprend en arrière-plan</span>
fg %1               <span class="cmt"># reprend au premier plan</span>
nohup commande &amp;    <span class="cmt"># survit à la fermeture du terminal</span>
disown %1           <span class="cmt"># détache de la table des tâches</span></code></div>
<p>Une tâche lancée avec <code>&amp;</code> reste liée au shell : si le terminal se ferme, elle peut recevoir SIGHUP. <code>nohup</code> redirige la sortie vers <code>nohup.out</code> et ignore SIGHUP. Pour un service réel, utilisez une unité <strong>systemd</strong>, pas nohup.</p>
`},
{id:'ch4-s5', title:'Priorités : nice et renice', html:`
<p>La priorité va de <strong>-20</strong> (la plus favorable) à <strong>19</strong> (la moins favorable). Seul root peut attribuer une valeur négative. La valeur par défaut est 0.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>nice -n 10 commande
renice 5 -p 4242
renice 10 -u ali
ps -eo pid,ni,cmd --sort=ni</code></div>
<p><code>nice</code> lance une commande avec une priorité ; <code>renice</code> modifie un processus existant. Les utilisateurs normaux ne peuvent que <strong>baisser</strong> la priorité (augmenter la valeur nice) de leurs processus ; seul root peut l’augmenter (valeur négative).</p>
<div class="callout exam"><span class="callout-ico">🎯</span><div>QCM type : quel signal pour arrêter proprement ? <strong>SIGTERM (15)</strong>. Pour forcer immédiatement ? <strong>SIGKILL (9)</strong>.</div></div>
`},
{id:'ch4-s6', title:'Surveiller les ressources', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>lsof -p 4242
lsof /var/log/messages
ss -tulpn
fuser -v /mnt/data
ls -l /proc/4242/fd
cat /proc/4242/status</code></div>
<p><code>lsof</code> liste les fichiers ouverts. <code>ss</code> affiche les sockets et ports en écoute (<code>-t</code> TCP, <code>-u</code> UDP, <code>-l</code> listen, <code>-p</code> processus, <code>-n</code> numérique). <code>fuser</code> identifie le processus qui utilise un fichier ou un point de montage — pratique avant <code>umount</code>.</p>
<p><code>/proc/PID</code> contient les informations du noyau sur le processus : <code>cmdline</code>, <code>status</code>, <code>fd/</code>, <code>cwd</code>, <code>environ</code>. Ces fichiers sont virtuels et ne consomment pas d’espace disque.</p>
`}
],
key:[
'PID 1 = systemd ; chaque processus a un PID et un PPID.',
'ps aux / ps -ef pour observer ; top pour le temps réel.',
'La load average se compare au nombre de CPU (nproc).',
'SIGTERM (15) arrêt propre ; SIGKILL (9) immédiat ; SIGHUP (1) recharge ; SIGSTOP (19) suspend.',
'&, jobs, fg, bg, nohup ; systemd pour un vrai service.',
'nice/renice : -20 prioritaire, 19 basse priorité ; root seul pour les valeurs négatives.'
],
cmds:[
{c:'ps aux',d:'Liste tous les processus.'},
{c:'top',d:'Moniteur temps réel.'},
{c:'pgrep -u ali bash',d:'Cherche des PID par utilisateur.'},
{c:'kill -15 PID',d:'Arrêt propre.'},
{c:'kill -9 PID',d:'Arrêt forcé.'},
{c:'jobs / fg %1',d:'Gère les tâches du shell.'},
{c:'nohup cmd &',d:'Lance sans dépendre du terminal.'},
{c:'nice -n 10 cmd',d:'Lance avec une priorité basse.'},
{c:'renice 5 -p PID',d:'Modifie la priorité.'},
{c:'ss -tulpn',d:'Ports et sockets en écoute.'}
],
traps:[
'<code>kill -9</code> ne permet aucune sauvegarde : à éviter en premier réflexe.',
'Une load élevée ne signifie pas toujours un CPU saturé : vérifiez l’attente I/O.',
'<code>nohup</code> n’est pas un gestionnaire de service : pas de redémarrage automatique.',
'Un processus zombie n’est pas tuable : c’est le parent qui doit le récolter.'
]
},
{
id:'ch5', num:'05', title:'systemd et démarrage', sub:'Services, cibles, journal de démarrage et récupération de root.', source:'Ses 03a · Lab 05', color:'#2d7dd2', minutes:35, icon:'🚀',
sections:[
{id:'ch5-s1', title:'Unités et systemctl', html:`
<p><strong>systemd</strong> est le gestionnaire de services et le premier processus (PID 1). Une <strong>unité</strong> décrit un service (<code>.service</code>), un point de montage (<code>.mount</code>), une cible (<code>.target</code>), un timer (<code>.timer</code>), etc. Les fichiers d’unités système sont dans <code>/usr/lib/systemd/system/</code>, ceux de l’administrateur dans <code>/etc/systemd/system/</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>systemctl start httpd
systemctl stop httpd
systemctl restart httpd
systemctl reload httpd
systemctl status httpd
systemctl enable httpd
systemctl disable httpd
systemctl is-enabled httpd
systemctl is-active httpd</code></div>
<p><strong>start</strong> démarre maintenant ; <strong>enable</strong> active au prochain démarrage. <code>restart</code> arrête puis redémarre ; <code>reload</code> recharge la configuration sans couper le service (si supporté). <code>status</code> affiche l’état, le PID et les dernières lignes du journal.</p>
<div class="callout warn"><span class="callout-ico">⚠️</span><div><code>enable</code> ne démarre pas le service ; <code>start</code> ne le rend pas persistant. Les deux sont souvent nécessaires.</div></div>
`},
{id:'ch5-s2', title:'Cibles et runlevel', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>systemctl get-default
systemctl set-default multi-user.target
systemctl isolate rescue.target
systemctl list-units --type=target
systemctl list-unit-files --type=service</code></div>
<p>Les cibles systemd remplacent les runlevels SysV. <strong>multi-user.target</strong> = mode texte multi-utilisateurs (runlevel 3) ; <strong>graphical.target</strong> = mode graphique (runlevel 5) ; <strong>rescue.target</strong> = secours mono-utilisateur ; <strong>emergency.target</strong> = minimum vital.</p>
<p><code>isolate</code> change immédiatement de cible et arrête les services non nécessaires. Sur un serveur, <code>multi-user.target</code> est le choix courant. Les dépendances sont visibles avec <code>systemctl list-dependencies</code>.</p>
`},
{id:'ch5-s3', title:'Analyser un service et ses logs', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>systemctl cat httpd
systemctl show httpd -p MainPID
systemctl list-dependencies httpd
journalctl -u httpd -b
journalctl -u httpd --since "1 hour ago"
systemctl daemon-reload</code></div>
<p><code>systemctl cat</code> affiche le contenu de l’unité et ses surcharges. Après modification d’un fichier d’unité, exécutez <strong>daemon-reload</strong> puis redémarrez le service. <code>journalctl -u</code> filtre par unité ; <code>-b</code> limite au démarrage courant.</p>
<p>Pour créer un service simple : un fichier <code>/etc/systemd/system/monservice.service</code> avec <code>[Unit]</code>, <code>[Service]</code> (<code>ExecStart</code>, <code>Restart=on-failure</code>) et <code>[Install]</code> (<code>WantedBy=multi-user.target</code>), puis <code>daemon-reload</code> et <code>enable --now</code>.</p>
`},
{id:'ch5-s4', title:'Le processus de démarrage', html:`
<p>Le chemin classique : <strong>firmware BIOS/UEFI</strong> → <strong>GRUB2</strong> → noyau Linux + <strong>initramfs</strong> → <strong>systemd</strong> → cible par défaut. GRUB lit <code>/boot/grub2/grub.cfg</code> (généré, ne pas éditer directement) ; la configuration se modifie dans <code>/etc/default/grub</code> puis <code>grub2-mkconfig -o /boot/grub2/grub.cfg</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>grub2-mkconfig -o /boot/grub2/grub.cfg
grubby --default-kernel
journalctl -b -p err
systemd-analyze
systemd-analyze blame</code></div>
<p>Sur UEFI, vérifiez <code>/boot/efi</code> et <code>efibootmgr</code>. L’initramfs contient les modules nécessaires pour monter la racine ; <code>dracut -f</code> le régénère. <code>systemd-analyze blame</code> classe les services les plus lents au démarrage.</p>
`},
{id:'ch5-s5', title:'Réinitialiser le mot de passe root', html:`
<p>Depuis GRUB, éditez l’entrée de démarrage (<code>e</code>), ajoutez <code>rd.break</code> à la ligne <code>linux</code>, puis <code>Ctrl+X</code> pour démarrer. Le système s’arrête dans l’initramfs avant le montage réel de la racine.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
reboot</code></div>
<p><code>/.autorelabel</code> demande à SELinux de recalculer les contextes au prochain démarrage. Sans ce fichier, SELinux peut bloquer la connexion après la modification. Si SELinux est en mode <em>enforcing</em>, le relabel peut prendre du temps.</p>
<div class="callout warn"><span class="callout-ico">⚠️</span><div>Cette procédure exige un accès physique/console. Sur un système chiffré ou avec Secure Boot verrouillé, elle peut être impossible sans clé.</div></div>
`},
{id:'ch5-s6', title:'Dépannage rapide', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>systemctl --failed
journalctl -xb
journalctl -p err -b
systemctl rescue
systemctl emergency
mount -o remount,rw /</code></div>
<p>En mode rescue, la racine est montée en lecture seule ; remontez-la en écriture avant toute correction. <code>systemctl --failed</code> liste les unités en échec. <code>journalctl -xb</code> montre le journal du dernier démarrage avec les messages noyau.</p>
<p>Une cible <code>emergency</code> ne monte que <code>/</code>, sans services réseau. La cible <code>rescue</code> monte les systèmes de fichiers locaux et lance un shell de secours. Dans les deux cas, un mot de passe root peut être demandé.</p>
`}
],
key:[
'PID 1 = systemd ; unités .service, .target, .mount, .timer.',
'start = maintenant ; enable = au démarrage ; les deux sont distincts.',
'reload recharge sans couper ; restart arrête puis relance.',
'multi-user.target = texte, graphical.target = graphique.',
'daemon-reload après modification d’une unité.',
'rd.break + remount rw + chroot + passwd + /.autorelabel pour root.',
'journalctl -u service -b et systemctl --failed pour diagnostiquer.'
],
cmds:[
{c:'systemctl status sshd',d:'État détaillé du service.'},
{c:'systemctl enable --now httpd',d:'Active et démarre immédiatement.'},
{c:'systemctl get-default',d:'Affiche la cible par défaut.'},
{c:'systemctl set-default multi-user.target',d:'Change la cible par défaut.'},
{c:'systemctl --failed',d:'Liste les unités en échec.'},
{c:'journalctl -u sshd -b',d:'Journal du service pour ce boot.'},
{c:'systemctl daemon-reload',d:'Recharge les fichiers d’unités.'},
{c:'systemd-analyze blame',d:'Temps de démarrage par service.'},
{c:'grub2-mkconfig -o /boot/grub2/grub.cfg',d:'Régénère la configuration GRUB.'},
{c:'mount -o remount,rw /sysroot',d:'Remonte la racine en écriture (rd.break).'}
],
traps:[
'<code>enable</code> sans <code>start</code> : le service ne tourne pas maintenant.',
'<code>reload</code> échoue si le service ne supporte pas la rechargement : utilisez restart.',
'Éditer <code>grub.cfg</code> à la main est écrasé à la régénération.',
'Oublier <code>/.autorelabel</code> après passwd root peut bloquer SELinux.',
'Oublier <code>daemon-reload</code> après création/modification d’une unité.'
]
},
{
id:'ch6', num:'06', title:'RPM et DNF', sub:'Installer, vérifier et gérer les paquets sous RHEL 10.', source:'Ses 03b · Lab 06', color:'#159a8c', minutes:40, icon:'📦',
sections:[
{id:'ch6-s1', title:'Paquets RPM et dépôts', html:`
<p>Un paquet RPM contient des fichiers, des métadonnées, des scripts et des dépendances. Le nom suit souvent <code>nom-version-release.arch.rpm</code>. RHEL utilise <strong>dnf</strong> (successeur de yum) pour résoudre les dépendances à partir de dépôts.</p>
<p>Les dépôts sont configurés dans <code>/etc/yum.repos.d/*.repo</code>. Un dépôt contient une URL <code>baseurl</code> ou un miroir, et une clé GPG. <code>/etc/dnf/dnf.conf</code> définit les options générales (cache, plugins, gpgcheck).</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>dnf repolist
dnf repolist --all
dnf makecache
dnf clean all</code></div>
<p><code>dnf repolist --all</code> inclut les dépôts désactivés. Si un dépôt est indisponible, DNF peut échouer ; <code>--disablerepo=</code> ou <code>--enablerepo=</code> permet de cibler un dépôt pour une commande.</p>
`},
{id:'ch6-s2', title:'Rechercher et installer', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>dnf search httpd
dnf info httpd
dnf provides /usr/sbin/httpd
dnf install httpd
dnf install ./paquet.rpm
dnf reinstall httpd
dnf remove httpd
dnf update
dnf upgrade</code></div>
<p><code>provides</code> retrouve le paquet qui fournit un fichier ou une capacité — très utile quand une commande est introuvable. <code>install ./fichier.rpm</code> installe un paquet local en résolvant les dépendances via les dépôts. <code>remove</code> supprime le paquet mais pas forcément ses dépendances devenues inutiles.</p>
<p>Les transactions sont enregistrées ; <code>dnf history</code> les liste et <code>dnf history undo ID</code> annule une transaction. <code>dnf check-update</code> liste les mises à jour sans les appliquer.</p>
`},
{id:'ch6-s3', title:'Interroger un paquet avec rpm', html:`
<div class="table-wrap"><table><thead><tr><th>Option</th><th>Question</th></tr></thead><tbody>
<tr><td><code>rpm -qa</code></td><td>Quels paquets sont installés ?</td></tr>
<tr><td><code>rpm -qi paquet</code></td><td>Informations détaillées.</td></tr>
<tr><td><code>rpm -ql paquet</code></td><td>Liste des fichiers installés.</td></tr>
<tr><td><code>rpm -qf /chemin</code></td><td>Quel paquet possède ce fichier ?</td></tr>
<tr><td><code>rpm -qc paquet</code></td><td>Fichiers de configuration.</td></tr>
<tr><td><code>rpm -qd paquet</code></td><td>Documentation.</td></tr>
<tr><td><code>rpm -qR paquet</code></td><td>Dépendances requises.</td></tr>
<tr><td><code>rpm -V paquet</code></td><td>Vérifie l’intégrité des fichiers installés.</td></tr>
<tr><td><code>rpm -qp --info fichier.rpm</code></td><td>Interroge un paquet non installé.</td></tr>
</tbody></table></div>
<p><code>rpm -V</code> affiche 9 caractères ; <code>.</code> = OK, <code>S</code> taille, <code>M</code> mode, <code>5</code> checksum, <code>D</code> device, <code>L</code> lien, <code>U</code> user, <code>G</code> groupe, <code>T</code> mtime. Un <code>c</code> après le nom indique un fichier de configuration modifié.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div><code>rpm -qf $(which ssh)</code> donne le paquet propriétaire de la commande ssh.</div></div>
`},
{id:'ch6-s4', title:'Installer/supprimer avec rpm', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>rpm -ivh paquet.rpm
rpm -Uvh paquet.rpm
rpm -Fvh *.rpm
rpm -e paquet
rpm -e --nodeps paquet
rpm -V paquet</code></div>
<p><code>-i</code> installe, <code>-U</code> met à jour ou installe, <code>-F</code> met à jour seulement si une version est déjà installée, <code>-v</code> verbeux, <code>-h</code> barre de progression. <code>-e</code> supprime. <code>--nodeps</code> force malgré les dépendances : à éviter, car il casse le système.</p>
<p>RPM ne résout pas les dépendances. Pour un paquet local avec dépendances, préférez <code>dnf install ./paquet.rpm</code> ; pour un paquet sans dépôt, <code>rpm -ivh</code> affichera les dépendances manquantes.</p>
<div class="callout warn"><span class="callout-ico">⚠️</span><div>Ne mélangez pas RPM de distributions différentes (RHEL, Fedora, CentOS) : les versions de bibliothèques peuvent être incompatibles. Utilisez les dépôts RHEL 10 ou des dépôts compatibles validés.</div></div>
`},
{id:'ch6-s5', title:'DNF avancé et dépannage', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>dnf group list
dnf group install "Development Tools"
dnf module list
dnf module install nom:stream
dnf history
dnf history undo 5
dnf download httpd
dnf --disablerepo="*" --enablerepo=baseos install paquet</code></div>
<p><code>dnf download</code> récupère un RPM sans l’installer. Les modules permettent de choisir une version (stream) d’un logiciel. En cas d’erreur de métadonnées : <code>dnf clean all &amp;&amp; dnf makecache</code>. Vérifiez aussi la connectivité, l’heure (certificats) et la clé GPG.</p>
<p>Une erreur de dépendance se lit de bas en haut : le paquet demandé, la capacité manquante, puis le paquet qui la fournit. <code>dnf repoquery --whatprovides "capacité"</code> aide à identifier le bon dépôt.</p>
`}
],
key:[
'RPM = format de paquet ; DNF = gestionnaire de dépendances.',
'rpm -qa / -qi / -ql / -qf / -qc / -qR / -V pour interroger.',
'rpm -ivh installe, -Uvh met à jour, -e supprime.',
'DNF : search, info, provides, install, remove, update, history.',
'Les dépôts sont dans /etc/yum.repos.d/*.repo.',
'dnf install ./paquet.rpm résout les dépendances locales.',
'--nodeps peut casser le système : à éviter.'
],
cmds:[
{c:'dnf repolist',d:'Liste les dépôts actifs.'},
{c:'dnf search ssh',d:'Cherche un paquet.'},
{c:'dnf info httpd',d:'Détails du paquet.'},
{c:'dnf provides /usr/sbin/sshd',d:'Trouve le paquet propriétaire.'},
{c:'dnf install httpd',d:'Installe avec dépendances.'},
{c:'dnf remove httpd',d:'Supprime le paquet.'},
{c:'dnf history',d:'Historique des transactions.'},
{c:'rpm -qa | grep ssh',d:'Paquets installés correspondants.'},
{c:'rpm -ql openssh-server',d:'Fichiers du paquet.'},
{c:'rpm -qf /etc/ssh/sshd_config',d:'Paquet propriétaire du fichier.'},
{c:'rpm -V openssh-server',d:'Vérifie l’intégrité.'}
],
traps:[
'<code>rpm -e --nodeps</code> casse les dépendances : ne pas utiliser sans nécessité absolue.',
'<code>dnf remove</code> ne nettoie pas automatiquement toutes les dépendances orphelines.',
'Un dépôt désactivé n’est pas visible dans <code>dnf repolist</code> (utilisez <code>--all</code>).',
'<code>rpm -Uvh</code> peut installer une version sans passer par les dépôts : préférez dnf.',
'<code>rpm -V</code> signale aussi les fichiers de configuration modifiés : ce n’est pas forcément une erreur.'
]
}
]);
