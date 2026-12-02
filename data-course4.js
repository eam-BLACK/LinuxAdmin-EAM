/* ===== Linux Admin-EAM — Cours 9 à 11 (français) ===== */
window.CHAPTERS = window.CHAPTERS.concat([
{
id:'ch9', num:'09', title:'Réseau et nmcli', sub:'Adresses, routes, DNS et connectivité avec NetworkManager.', source:'Ses 05 · Labs 10-11', color:'#2d7dd2', minutes:40, icon:'🌐',
sections:[
{id:'ch9-s1', title:'Adresses, routes et ports', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>ip addr show
ip -br a
ip route
ip route get 8.8.8.8
ss -tulpn
hostname
hostnamectl</code></div>
<p><code>ip a</code> affiche les interfaces et adresses ; <code>ip -br a</code> donne une vue compacte. <code>ip r</code> affiche la table de routage, avec la route par défaut (<code>default via … dev …</code>). <code>ip route get</code> indique l’interface et la source utilisées pour joindre une destination.</p>
<p><code>ss -tulpn</code> liste les sockets en écoute : TCP (<code>-t</code>), UDP (<code>-u</code>), listening (<code>-l</code>), processus (<code>-p</code>), ports numériques (<code>-n</code>). Le couple <strong>adresse:port</strong> identifie le service ; <code>0.0.0.0</code> ou <code>::</code> signifie toutes les interfaces.</p>
`},
{id:'ch9-s2', title:'NetworkManager et nmcli', html:`
<p><strong>NetworkManager</strong> gère les connexions réseau. Une <strong>connexion</strong> (profil) contient la configuration ; une <strong>interface</strong> est le matériel. <code>nmcli</code> est l’outil en ligne de commande ; <code>nmtui</code> est l’interface texte.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>nmcli device status
nmcli connection show
nmcli connection show "Wired connection 1"
nmcli connection up "Wired connection 1"
nmcli connection down "Wired connection 1"
nmcli device connect eth0</code></div>
<p>Une connexion peut être active sur une interface, ou seulement configurée. <code>nmcli device status</code> distingue <em>connected</em>, <em>disconnected</em>, <em>unmanaged</em>. Si une interface est <em>unmanaged</em>, NetworkManager ne la gère pas (souvent une configuration manuelle ou un autre gestionnaire).</p>
`},
{id:'ch9-s3', title:'Configurer une IP statique', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>nmcli connection modify "Wired connection 1" \
  ipv4.method manual \
  ipv4.addresses 192.168.10.50/24 \
  ipv4.gateway 192.168.10.1 \
  ipv4.dns "192.168.10.1 1.1.1.1"
nmcli connection up "Wired connection 1"
nmcli connection show "Wired connection 1" | grep ipv4</code></div>
<p>Pour créer une nouvelle connexion :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>nmcli connection add type ethernet con-name static-eth0 ifname eth0 \
  ipv4.method manual ipv4.addresses 10.0.0.10/24 ipv4.gateway 10.0.0.1
nmcli connection modify static-eth0 connection.autoconnect yes</code></div>
<p><code>ipv4.method</code> : <code>auto</code> (DHCP), <code>manual</code> (statique), <code>disabled</code>. Les modifications ne s’appliquent qu’après <code>nmcli connection up</code> (ou <code>reload</code>). Vérifiez avec <code>ip a</code> et <code>ip r</code>.</p>
`},
{id:'ch9-s4', title:'DNS et nom d’hôte', html:`
<p>NetworkManager écrit les serveurs DNS dans <code>/etc/resolv.conf</code> ; ne l’éditez pas manuellement si NetworkManager gère la connexion. Vérifiez avec <code>nmcli dev show | grep DNS</code> et <code>resolvectl status</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>hostnamectl set-hostname server1.eam.lan
hostname
cat /etc/hosts
getent hosts server1
dig server1.eam.lan
nslookup server1.eam.lan</code></div>
<p><code>/etc/hosts</code> est prioritaire pour la résolution locale (selon <code>/etc/nsswitch.conf</code>). <code>getent hosts</code> teste la résolution réelle, contrairement à <code>ping</code> qui peut répondre depuis le cache. <code>hostnamectl</code> change le nom de façon persistante.</p>
`},
{id:'ch9-s5', title:'Pare-feu et dépannage', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>firewall-cmd --state
firewall-cmd --get-default-zone
firewall-cmd --list-all
firewall-cmd --add-service=http --permanent
firewall-cmd --add-port=8080/tcp --permanent
firewall-cmd --reload
firewall-cmd --list-services</code></div>
<p><strong>firewalld</strong> filtre par zones et services. <code>--permanent</code> enregistre la règle pour les prochains démarrages ; sans <code>--reload</code>, elle n’est pas appliquée immédiatement. <code>--add-service</code> ouvre les ports définis pour le service ; <code>--add-port</code> ouvre un port précis.</p>
<p>Dépannage : <code>ping</code> (ICMP peut être bloqué), <code>ip route get</code>, <code>ss -tulpn</code> (service en écoute ?), <code>firewall-cmd --list-ports</code>, <code>curl -v</code>, <code>traceroute</code>. Vérifiez aussi SELinux avec <code>getenforce</code> et <code>ausearch -m avc -ts recent</code>.</p>
`}
],
key:[
'ip a / ip r / ss -tulpn : adresses, routes et ports.',
'NetworkManager : profils (connections) et interfaces (devices).',
'nmcli con mod ipv4.method manual + addresses/gateway/dns.',
'Appliquer avec nmcli con up ; vérifier ip a et ip r.',
'DNS via NetworkManager ; /etc/hosts pour la résolution locale.',
'firewall-cmd --permanent puis --reload pour appliquer.'
],
cmds:[
{c:'ip -br a',d:'Adresses des interfaces en format court.'},
{c:'ip route',d:'Table de routage.'},
{c:'ss -tulpn',d:'Ports en écoute et processus.'},
{c:'nmcli device status',d:'État des interfaces.'},
{c:'nmcli connection show',d:'Liste des profils.'},
{c:'nmcli con mod ... ipv4.method manual ...',d:'Configure une IP statique.'},
{c:'nmcli con up "profil"',d:'Active la connexion.'},
{c:'hostnamectl set-hostname nom',d:'Change le nom d’hôte.'},
{c:'getent hosts nom',d:'Teste la résolution de noms.'},
{c:'firewall-cmd --list-all',d:'Règles de la zone par défaut.'},
{c:'firewall-cmd --reload',d:'Applique les règles permanentes.'}
],
traps:[
'Modifier <code>/etc/resolv.conf</code> à la main peut être écrasé par NetworkManager.',
'<code>ip addr add</code> est temporaire : perdu après redémarrage ou réactivation.',
'<code>--permanent</code> sans <code>--reload</code> ne s’applique pas tout de suite.',
'Un service peut écouter sur <code>127.0.0.1</code> seulement : inaccessible depuis le réseau.',
'<code>ping</code> qui échoue ne prouve pas que le réseau est coupé (ICMP filtré).'
]
},
{
id:'ch10', num:'10', title:'SSH, tar et rsync', sub:'Administration à distance et sauvegardes fiables.', source:'Ses 05 · Lab 11', color:'#159a8c', minutes:40, icon:'🔑',
sections:[
{id:'ch10-s1', title:'Serveur SSH et configuration', html:`
<p><strong>OpenSSH</strong> fournit le serveur <code>sshd</code> (port 22 par défaut) et le client <code>ssh</code>. La configuration du serveur est dans <code>/etc/ssh/sshd_config</code> et <code>/etc/ssh/sshd_config.d/</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>systemctl status sshd
sshd -t                 <span class="cmt"># teste la syntaxe</span>
systemctl reload sshd
ssh -p 2222 ali@server1
ssh ali@server1</code></div>
<p>Options importantes : <code>Port</code>, <code>PermitRootLogin</code> (<code>no</code> ou <code>prohibit-password</code>), <code>PasswordAuthentication</code>, <code>AllowUsers</code>, <code>PubkeyAuthentication</code>. Après modification, testez avec <code>sshd -t</code> puis rechargez. Une erreur de syntaxe peut couper l’accès distant.</p>
<div class="callout warn"><span class="callout-ico">⚠️</span><div>Avant de fermer votre session, testez la nouvelle configuration dans un second terminal. Gardez un accès de secours (console) en cas d’erreur.</div></div>
`},
{id:'ch10-s2', title:'Authentification par clés', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>ssh-keygen -t ed25519 -C "ali@poste"
ssh-copy-id ali@server1
ssh-add ~/.ssh/id_ed25519
ls -la ~/.ssh</code></div>
<p>La clé privée (<code>id_ed25519</code>) reste sur le poste, protégée par une passphrase. La clé publique (<code>id_ed25519.pub</code>) est ajoutée dans <code>~/.ssh/authorized_keys</code> du serveur via <code>ssh-copy-id</code>.</p>
<p>Permissions strictes : <code>~/.ssh</code> en 700, <code>authorized_keys</code> en 600, clé privée en 600. Un home ou un dossier trop ouvert peut faire refuser la clé par sshd. <code>ssh-agent</code> garde la clé déverrouillée en mémoire.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div><code>ssh -v</code> affiche le détail de la négociation et permet de voir quelle clé est proposée/refusée.</div></div>
`},
{id:'ch10-s3', title:'Copier des fichiers : scp et sftp', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>scp fichier ali@server1:/tmp/
scp -r dossier ali@server1:/srv/
scp ali@server1:/var/log/messages ./messages
sftp ali@server1
sftp&gt; put fichier
sftp&gt; get fichier</code></div>
<p><code>scp</code> s’appuie sur SSH et respecte les permissions de l’utilisateur distant. <code>sftp</code> ouvre une session interactive (<code>ls</code>, <code>cd</code>, <code>put</code>, <code>get</code>). Pour de gros volumes ou des reprises, préférez <code>rsync</code>.</p>
<p>Le transfert peut être restreint par les permissions du dossier distant, SELinux ou le pare-feu. Vérifiez l’espace disponible avec <code>df -h</code> sur la cible.</p>
`},
{id:'ch10-s4', title:'Archives avec tar', html:`
<div class="table-wrap"><table><thead><tr><th>Option</th><th>Rôle</th></tr></thead><tbody>
<tr><td><code>-c</code></td><td>Créer une archive.</td></tr>
<tr><td><code>-x</code></td><td>Extraire.</td></tr>
<tr><td><code>-t</code></td><td>Lister le contenu.</td></tr>
<tr><td><code>-v</code></td><td>Verbeux.</td></tr>
<tr><td><code>-f</code></td><td>Fichier archive.</td></tr>
<tr><td><code>-z</code></td><td>Compression gzip.</td></tr>
<tr><td><code>-j</code></td><td>Compression bzip2.</td></tr>
<tr><td><code>-J</code></td><td>Compression xz.</td></tr>
<tr><td><code>-C</code></td><td>Changer de répertoire avant l’opération.</td></tr>
<tr><td><code>--exclude</code></td><td>Exclure un motif.</td></tr>
</tbody></table></div>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>tar -czvf sauvegarde.tar.gz /etc /home
tar -tzvf sauvegarde.tar.gz
tar -xzvf sauvegarde.tar.gz -C /restore
tar -czf etc.tar.gz --exclude='*.log' /etc</code></div>
<p>Attention aux chemins absolus : l’archive contient <code>etc/…</code> sans le <code>/</code>, et l’extraction recrée l’arborescence sous le répertoire courant. Pour restaurer au bon endroit, utilisez <code>-C /</code>. <code>tar</code> ne préserve pas les ACL par défaut sans options adaptées.</p>
`},
{id:'ch10-s5', title:'rsync : sauvegardes incrémentales', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>rsync -av /srv/data/ /backup/data/
rsync -av --delete /srv/data/ /backup/data/
rsync -av -e ssh /srv/data/ ali@server1:/backup/
rsync -avn --delete /srv/data/ /backup/data/</code></div>
<p>La présence ou l’absence du <strong>slash final</strong> change tout : <code>/srv/data/</code> copie le <em>contenu</em> de data ; <code>/srv/data</code> copie le <em>dossier</em> data. <code>--delete</code> supprime dans la destination ce qui n’existe plus dans la source (miroir exact) — à utiliser avec prudence.</p>
<p><code>-n</code> (dry-run) simule sans modifier. <code>-a</code> = archive (récursif, droits, dates, liens). <code>-v</code> = verbeux. <code>-z</code> compresse le transfert. <code>--exclude</code> exclut un motif.</p>
<div class="callout exam"><span class="callout-ico">🎯</span><div>Question type : quelle commande synchronise en miroir avec suppression ? <code>rsync -av --delete source/ dest/</code>.</div></div>
`}
],
key:[
'sshd_config : Port, PermitRootLogin, PasswordAuthentication, AllowUsers.',
'Tester avec sshd -t puis systemctl reload sshd.',
'Clés : ssh-keygen, ssh-copy-id, permissions 700/600.',
'scp pour un transfert simple, sftp pour une session interactive.',
'tar : -c/-x/-t, -f, -z/-j/-J, -C, --exclude.',
'rsync -av ; slash final = contenu ; --delete = miroir.',
'rsync -n pour simuler avant de supprimer.'
],
cmds:[
{c:'ssh-keygen -t ed25519',d:'Génère une paire de clés.'},
{c:'ssh-copy-id ali@server1',d:'Copie la clé publique sur le serveur.'},
{c:'sshd -t',d:'Vérifie la syntaxe de sshd_config.'},
{c:'scp -r dossier ali@server1:/srv/',d:'Copie récursive via SSH.'},
{c:'tar -czvf archive.tar.gz /etc',d:'Archive compressée gzip.'},
{c:'tar -xzvf archive.tar.gz -C /restore',d:'Extrait dans un dossier.'},
{c:'rsync -av source/ dest/',d:'Synchronise le contenu.'},
{c:'rsync -av --delete source/ dest/',d:'Miroir avec suppression.'},
{c:'rsync -avn source/ dest/',d:'Simulation dry-run.'}
],
traps:[
'<code>rsync source/ dest/</code> et <code>rsync source dest/</code> ne copient pas la même chose (slash final).',
'<code>--delete</code> peut effacer des données si la source est vide ou mal montée.',
'Un <code>tar -x</code> en root peut écraser des fichiers système : extrayez dans un dossier de test.',
'Les permissions trop larges sur <code>~/.ssh</code> font échouer l’authentification par clé.',
'Changer le port SSH sans ajuster le pare-feu/SELinux coupe l’accès.',
'<code>sshd -t</code> est obligatoire avant reload.'
]
},
{
id:'ch11', num:'11', title:'Journaux et temps', sub:'Exploiter journald, rsyslog, logrotate et synchroniser l’horloge.', source:'Ses 05 · Lab 10', color:'#d9534f', minutes:35, icon:'🕒',
sections:[
{id:'ch11-s1', title:'journalctl : le journal systemd', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>journalctl
journalctl -b
journalctl -b -1
journalctl -u sshd
journalctl -p err -b
journalctl --since "2026-01-01 08:00" --until "2026-01-01 12:00"
journalctl -f
journalctl -n 50</code></div>
<p><code>-b</code> = démarrage courant, <code>-b -1</code> = précédent. <code>-u</code> filtre par unité. <code>-p</code> filtre par priorité (<code>err</code>, <code>warning</code>…). <code>--since</code>/<code>--until</code> filtrent par date. <code>-f</code> suit en direct. <code>-n</code> limite le nombre de lignes.</p>
<p>Par défaut, le journal peut être volatil (dans <code>/run/log/journal</code>). Pour le rendre persistant :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>mkdir -p /var/log/journal
systemctl restart systemd-journald
journalctl --disk-usage
journalctl --vacuum-size=500M</code></div>
<p>On peut aussi régler <code>Storage=persistent</code> dans <code>/etc/systemd/journald.conf</code>. <code>--vacuum-size</code> limite l’espace utilisé.</p>
`},
{id:'ch11-s2', title:'rsyslog et fichiers de logs', html:`
<p><strong>rsyslog</strong> collecte et écrit les logs dans des fichiers classiques selon des règles (<code>/etc/rsyslog.conf</code>, <code>/etc/rsyslog.d/</code>). Sous RHEL : <code>/var/log/messages</code> (général), <code>/var/log/secure</code> (authentification/SSH), <code>/var/log/cron</code>, <code>/var/log/maillog</code>, <code>/var/log/boot.log</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>logger "test de journal"
tail -f /var/log/messages
dmesg | tail
dmesg -T
journalctl -k</code></div>
<p><code>logger</code> envoie un message au journal système. <code>dmesg</code> affiche le tampon noyau ; <code>dmesg -T</code> ajoute des dates lisibles. Les logs noyau sont aussi dans <code>journalctl -k</code>.</p>
<p>Une règle rsyslog typique : <code>authpriv.* /var/log/secure</code>. Après modification, <code>rsyslogd -N1</code> vérifie la syntaxe puis <code>systemctl restart rsyslog</code>.</p>
`},
{id:'ch11-s3', title:'Rotation des journaux', html:`
<p><strong>logrotate</strong> archive et compresse les logs pour éviter de remplir le disque. La configuration globale est <code>/etc/logrotate.conf</code> ; les règles par service sont dans <code>/etc/logrotate.d/</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>logrotate -d /etc/logrotate.conf
logrotate -f /etc/logrotate.d/httpd
cat /etc/logrotate.d/httpd</code></div>
<p>Directives courantes : <code>daily</code>/<code>weekly</code>/<code>monthly</code>, <code>rotate N</code>, <code>compress</code>, <code>missingok</code>, <code>notifempty</code>, <code>create mode user group</code>, <code>postrotate</code>. <code>-d</code> = debug (aucune modification) ; <code>-f</code> = force une rotation.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div>Après une rotation, un service doit souvent rouvrir son fichier de log : la directive <code>postrotate</code> avec <code>systemctl reload</code> ou <code>kill -HUP</code> est fréquente.</div></div>
`},
{id:'ch11-s4', title:'Horloge et timezone', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>timedatectl
timedatectl set-timezone Africa/Casablanca
timedatectl set-ntp true
timedatectl set-time "2026-01-15 10:30:00"
date
hwclock --show</code></div>
<p><code>timedatectl</code> affiche l’heure locale, l’UTC, la timezone, l’état NTP et le statut RTC. <code>set-ntp true</code> active la synchronisation via systemd-timesyncd/chrony selon la configuration. Le changement de timezone n’affecte que l’affichage, pas l’horloge système en UTC.</p>
<p>Sur RHEL, <strong>chrony</strong> est le client NTP : configuration <code>/etc/chrony.conf</code> (<code>pool</code>/<code>server</code>, <code>iburst</code>), service <code>chronyd</code>. <code>chronyc sources -v</code> et <code>chronyc tracking</code> diagnostiquent la synchronisation.</p>
`},
{id:'ch11-s5', title:'Diagnostic des logs et du temps', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>systemctl status chronyd
chronyc sources -v
chronyc tracking
journalctl -u chronyd -b
grep -i error /var/log/messages
ausearch -m avc -ts recent</code></div>
<p>Une dérive d’horloge peut casser TLS, Kerberos, les journaux et les sauvegardes. Vérifiez d’abord que <code>chronyd</code> tourne et que les sources sont joignables (port UDP 123). <code>chronyc tracking</code> affiche le décalage et la source active.</p>
<p>SELinux peut bloquer un service : les refus sont dans <code>/var/log/audit/audit.log</code> et visibles avec <code>ausearch -m avc</code>. Ne désactivez pas SELinux pour « réparer » : corrigez le contexte avec <code>restorecon</code> ou une règle <code>semanage</code>.</p>
`}
],
key:[
'journalctl -b / -b -1 / -u / -p / --since / -f / -n.',
'Journal persistant : /var/log/journal ou Storage=persistent.',
'/var/log/messages général, /var/log/secure authentification.',
'logger envoie un message ; dmesg affiche le noyau.',
'logrotate -d teste, -f force ; règles dans /etc/logrotate.d/.',
'timedatectl gère timezone/NTP ; chronyc pour la synchronisation.',
'ausearch -m avc pour les refus SELinux.'
],
cmds:[
{c:'journalctl -b',d:'Journal du démarrage courant.'},
{c:'journalctl -u sshd -b',d:'Journal du service sshd.'},
{c:'journalctl -p err -b',d:'Erreurs du boot courant.'},
{c:'journalctl -f',d:'Suivi en temps réel.'},
{c:'journalctl --vacuum-size=500M',d:'Limite la taille du journal.'},
{c:'logger "test"',d:'Écrit un message dans le journal.'},
{c:'dmesg -T',d:'Messages noyau avec dates.'},
{c:'logrotate -d /etc/logrotate.conf',d:'Simulation de rotation.'},
{c:'timedatectl',d:'Heure, timezone et NTP.'},
{c:'chronyc sources -v',d:'Sources NTP et état.'},
{c:'chronyc tracking',d:'Décalage d’horloge.'}
],
traps:[
'Le journal systemd n’est pas persistant par défaut sur toutes les installations.',
'<code>logrotate -d</code> ne modifie rien ; <code>-f</code> force une rotation.',
'Modifier la timezone ne change pas l’heure UTC ; l’horloge matérielle peut être en UTC.',
'Un décalage d’horloge peut faire échouer TLS/SSH/Kerberos.',
'Désactiver SELinux masque le problème au lieu de le corriger.'
]
}
]);
