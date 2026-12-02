/* ===== Linux Admin-EAM — Cours 1 à 6 (français) ===== */
window.CHAPTERS = [
{
id:'ch1', num:'01', title:'Shell et gestion des fichiers', sub:'Se repérer, créer, copier, chercher et éditer des fichiers sans se perdre.', source:'Ses 01 · Lab 01', color:'#159a8c', minutes:35, icon:'🐧',
sections:[
{id:'ch1-s1', title:'RHEL et Linux en bref', html:`
<p><strong>Linux</strong> est le noyau (kernel), pas la distribution. <strong>RHEL</strong> (Red Hat Enterprise Linux) est une distribution professionnelle construite autour de ce noyau : outils GNU, <strong>systemd</strong>, <strong>SELinux</strong>, dépôts RPM et support. La version du cours est <strong>RHEL 10</strong>.</p>
<p>Le shell est l’interpréteur qui lit vos commandes et les transmet au système. Sous RHEL, le shell par défaut de root est <code>/bin/bash</code>. On reconnaît le niveau d’utilisateur au prompt :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>[student@servera ~]$ <span class="cmt"># utilisateur normal</span>
[root@servera ~]# <span class="cmt"># root</span></code></div>
<p>Le prompt indique <strong>utilisateur@machine</strong>, le répertoire courant (<code>~</code> = home) et le symbole <code>$</code> ou <code>#</code>. Une commande se compose d’un nom, d’options (<code>-l</code>, <code>--help</code>) et d’arguments. <code>man commande</code> affiche le manuel ; <code>commande --help</code> donne un résumé.</p>
<div class="card dashed"><strong>À retenir :</strong> Linux est sensible à la casse. <code>Fichier</code>, <code>fichier</code> et <code>FICHIER</code> sont trois noms différents.</div>
`},
{id:'ch1-s2', title:'Arborescence et navigation', html:`
<p>Tout part de la racine <code>/</code>. Les répertoires importants : <code>/etc</code> (configuration), <code>/home</code> (utilisateurs), <code>/root</code> (home de root), <code>/var</code> (données variables, logs), <code>/tmp</code> (temporaire), <code>/dev</code> (périphériques), <code>/proc</code> et <code>/sys</code> (pseudo-systèmes du noyau), <code>/usr</code> (programmes et bibliothèques), <code>/opt</code> (logiciels additionnels).</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>pwd                  <span class="cmt"># répertoire courant</span>
ls -la               <span class="cmt"># tout, y compris les fichiers cachés</span>
cd /tmp              <span class="cmt"># chemin absolu</span>
cd ../etc            <span class="cmt"># chemin relatif</span>
cd ~                 <span class="cmt"># retour au home</span></code></div>
<p>Un chemin <strong>absolu</strong> commence par <code>/</code>. Un chemin <strong>relatif</strong> part du répertoire courant. <code>.</code> désigne le dossier courant, <code>..</code> le dossier parent. Les fichiers cachés commencent par un point (ex. <code>.bashrc</code>) et n’apparaissent qu’avec <code>ls -a</code>.</p>
`},
{id:'ch1-s3', title:'Créer, copier, déplacer, supprimer', html:`
<div class="table-wrap"><table><thead><tr><th>Commande</th><th>Rôle</th></tr></thead><tbody>
<tr><td><code>touch f</code></td><td>Crée un fichier vide ou met à jour sa date.</td></tr>
<tr><td><code>mkdir -p a/b/c</code></td><td>Crée toute l’arborescence, sans erreur si elle existe.</td></tr>
<tr><td><code>cp source dest</code></td><td>Copie un fichier.</td></tr>
<tr><td><code>cp -r dossier dest</code></td><td>Copie un dossier et son contenu.</td></tr>
<tr><td><code>mv source dest</code></td><td>Déplace ou renomme.</td></tr>
<tr><td><code>rm fichier</code></td><td>Supprime un fichier.</td></tr>
<tr><td><code>rm -r dossier</code></td><td>Supprime un dossier récursivement.</td></tr>
<tr><td><code>file f</code></td><td>Donne le type réel du fichier.</td></tr>
</tbody></table></div>
<p><code>rm -rf</code> ne demande aucune confirmation : à utiliser avec une extrême prudence, surtout avec une variable vide. <code>cp</code> et <code>mv</code> écrasent la destination sans avertissement par défaut. Pour être prévenu, utilisez <code>cp -i</code> ou <code>mv -i</code>.</p>
<div class="callout warn"><span class="callout-ico">⚠️</span><div><strong>Piège classique :</strong> <code>mv /etc/skel /tmp/skel</code> déplace le dossier ; <code>cp -a /etc/skel /tmp/skel</code> le copie en conservant droits, liens et dates.</div></div>
`},
{id:'ch1-s4', title:'Lire, chercher, rediriger', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>cat /etc/hosts          <span class="cmt"># afficher</span>
less /var/log/messages  <span class="cmt"># lire page par page (q pour quitter)</span>
head -n 5 f            <span class="cmt"># 5 premières lignes</span>
tail -f /var/log/secure <span class="cmt"># suivre en direct</span>
wc -l f                <span class="cmt"># compter les lignes</span>
find /etc -name "*.conf"
grep -r "PermitRootLogin" /etc/ssh</code></div>
<p><strong>find</strong> cherche par nom, type, taille ou date. <strong>grep</strong> cherche dans le contenu. Les redirections : <code>&gt;</code> écrase, <code>&gt;&gt;</code> ajoute, <code>2&gt;</code> redirige les erreurs, <code>2&gt;&amp;1</code> fusionne sortie et erreurs. Le pipe <code>|</code> envoie la sortie d’une commande vers une autre :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>ls -l /etc | grep ssh
ps aux | grep sshd
echo "ligne" &gt;&gt; notes.txt 2&gt;&amp;1</code></div>
<p><strong>Liens :</strong> un lien symbolique (<code>ln -s cible lien</code>) pointe vers un chemin ; un lien physique (<code>ln cible lien</code>) partage le même inode. Supprimer le lien symbolique ne supprime pas la cible.</p>
`},
{id:'ch1-s5', title:'Wildcards, quoting et vim', html:`
<p>Le shell développe les motifs avant d’exécuter la commande : <code>*</code> (n’importe quelle chaîne), <code>?</code> (un caractère), <code>[abc]</code> (un caractère parmi), <code>[0-9]</code> (un chiffre). Les guillemets protègent l’interprétation :</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>echo '$HOME'   <span class="cmt"># littéral : $HOME</span>
echo "$HOME"   <span class="cmt"># développé : /home/student</span>
ls /etc/*.conf
cp rapport{.txt,.bak}   <span class="cmt"># bracelet : deux noms</span></code></div>
<p><strong>vim</strong> fonctionne en modes. <code>i</code> insère, <code>Esc</code> revient en mode normal, <code>:w</code> enregistre, <code>:q</code> quitte, <code>:wq</code> enregistre et quitte, <code>:q!</code> quitte sans enregistrer. En mode normal : <code>dd</code> coupe une ligne, <code>yy</code> copie, <code>p</code> colle, <code>/mot</code> cherche, <code>n</code> occurrence suivante.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div>Pour éditer un fichier système, passez par <code>sudo vim /etc/…</code>. Pour une modification rapide, <code>echo</code> avec redirection est possible, mais vim reste plus sûr pour les fichiers structurés.</div></div>
`}
],
key:[
'Linux = noyau ; RHEL = distribution professionnelle autour du noyau.',
'Les chemins absolus commencent par / ; les relatifs partent du dossier courant.',
'cp -r pour un dossier, mv pour déplacer/renommer, rm -rf à manier avec précaution.',
'find cherche les noms/types, grep cherche dans le contenu.',
'Le lien symbolique pointe vers un chemin ; le lien physique partage l’inode.',
'vim : i pour insérer, Échap, :wq pour enregistrer et quitter.'
],
cmds:[
{c:'pwd',d:'Affiche le répertoire courant.'},
{c:'ls -la',d:'Liste tout, y compris les fichiers cachés, avec détails.'},
{c:'cd /tmp',d:'Change de répertoire (absolu).'},
{c:'mkdir -p a/b/c',d:'Crée une arborescence complète.'},
{c:'cp -a source dest',d:'Copie en conservant attributs et liens.'},
{c:'mv source dest',d:'Déplace ou renomme.'},
{c:'find / -name "*.conf"',d:'Cherche par nom dans l’arborescence.'},
{c:'grep -r motif /etc',d:'Cherche un motif dans le contenu, récursivement.'},
{c:'ln -s cible lien',d:'Crée un lien symbolique.'},
{c:'vim fichier',d:'Édite un fichier texte.'}
],
traps:[
'<code>rm -rf $VIDE/</code> peut supprimer la racine : vérifiez toujours la variable.',
'<code>echo "$HOME"</code> développe la variable ; <code>echo \'$HOME\'</code> l’affiche littéralement.',
'Un lien symbolique cassé reste présent : <code>ls -l</code> l’affiche en rouge.',
'<code>cp</code> sans <code>-r</code> refuse de copier un dossier.'
]
},
{
id:'ch2', num:'02', title:'Utilisateurs et groupes', sub:'Comptes, mots de passe, groupes et délégation avec sudo.', source:'Ses 02 · Lab 02', color:'#7a63e8', minutes:30, icon:'👥',
sections:[
{id:'ch2-s1', title:'Les fichiers comptes', html:`
<p>Les comptes locaux sont décrits dans trois fichiers : <code>/etc/passwd</code>, <code>/etc/shadow</code> et <code>/etc/group</code>. <code>/etc/passwd</code> est lisible par tous ; <code>/etc/shadow</code> contient les empreintes de mots de passe et n’est lisible que par root.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>student:x:1000:1000:Student:/home/student:/bin/bash
<span class="cmt"># nom : x : UID : GID : GECOS : home : shell</span></code></div>
<p><strong>UID 0</strong> = root. Les UID <strong>1–999</strong> sont réservés aux comptes système/services ; les UID <strong>1000+</strong> sont les utilisateurs humains (selon la politique). Le champ GECOS contient le nom complet et éventuellement le téléphone/bureau. Le shell <code>/sbin/nologin</code> interdit la connexion interactive.</p>
<p>Le groupe principal est dans <code>/etc/passwd</code> (GID). Les groupes supplémentaires sont listés dans <code>/etc/group</code>, champ 4. Un utilisateur peut appartenir à plusieurs groupes.</p>
`},
{id:'ch2-s2', title:'Créer et modifier un compte', html:`
<div class="table-wrap"><table><thead><tr><th>Commande</th><th>Rôle</th></tr></thead><tbody>
<tr><td><code>useradd -m -s /bin/bash ali</code></td><td>Crée le compte et son home.</td></tr>
<tr><td><code>useradd -r svc</code></td><td>Compte système (UID &lt; 1000, pas de home par défaut).</td></tr>
<tr><td><code>passwd ali</code></td><td>Définit ou change le mot de passe.</td></tr>
<tr><td><code>usermod -aG wheel ali</code></td><td>Ajoute aux groupes secondaires (le -a est essentiel).</td></tr>
<tr><td><code>usermod -s /sbin/nologin ali</code></td><td>Change le shell.</td></tr>
<tr><td><code>userdel -r ali</code></td><td>Supprime le compte et son home (-r).</td></tr>
<tr><td><code>id ali</code></td><td>Affiche UID, GID et groupes.</td></tr>
<tr><td><code>chage -l ali</code></td><td>Affiche la politique d’expiration.</td></tr>
</tbody></table></div>
<p>Le fichier <code>/etc/skel</code> sert de modèle : son contenu est copié dans le home lors de la création avec <code>-m</code>. Le fichier <code>/etc/login.defs</code> fixe les valeurs par défaut (plage UID, durée du mot de passe).</p>
<div class="callout warn"><span class="callout-ico">⚠️</span><div><code>usermod -G groupe user</code> <strong>remplace</strong> les groupes secondaires. Pour ajouter sans écraser, utilisez <code>-aG</code>.</div></div>
`},
{id:'ch2-s3', title:'Groupes et appartenance', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>groupadd devs
gpasswd -a ali devs      <span class="cmt"># ajouter un membre</span>
gpasswd -d ali devs      <span class="cmt"># retirer un membre</span>
groups ali
getent group devs</code></div>
<p>Le <strong>groupe principal</strong> est celui qui possède les fichiers créés par l’utilisateur (avec le bit SGID, c’est le groupe du dossier). Les groupes secondaires donnent des droits supplémentaires. <code>newgrp devs</code> ouvre un shell avec un autre groupe principal ; la commande <code>id</code> permet de vérifier.</p>
<p>Le groupe <code>wheel</code> est utilisé par défaut dans RHEL pour autoriser <code>sudo</code>. SELinux peut aussi restreindre les actions des utilisateurs.</p>
`},
{id:'ch2-s4', title:'su, sudo et sudoers', html:`
<p><code>su -</code> ouvre un shell root (ou un autre utilisateur) après authentification. <code>sudo commande</code> exécute une commande avec les privilèges définis dans <code>/etc/sudoers</code>, sans partager le mot de passe root. La politique est lue dans <code>/etc/sudoers</code> et <code>/etc/sudoers.d/</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>sudo visudo
<span class="cmt"># ligne typique :</span>
%wheel ALL=(ALL) ALL
ali ALL=(ALL) ALL</code></div>
<p>Éditez toujours avec <code>visudo</code> : il vérifie la syntaxe avant d’enregistrer. Une erreur dans sudoers peut bloquer sudo pour tous. <code>sudo -l</code> liste les droits de l’utilisateur courant. <code>su -</code> charge l’environnement complet de root ; <code>su</code> sans tiret conserve une partie de l’environnement.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div>Pour un accès d’administration, ajoutez l’utilisateur au groupe <code>wheel</code> : <code>usermod -aG wheel ali</code>. Déconnectez/reconnectez-vous pour que le groupe soit actif.</div></div>
`},
{id:'ch2-s5', title:'Verrouillage et expiration', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>passwd -l ali       <span class="cmt"># verrouille le mot de passe</span>
passwd -u ali       <span class="cmt"># déverrouille</span>
chage -E 2026-12-31 ali
chage -M 90 -m 7 -W 14 ali
chage -d 0 ali      <span class="cmt"># force le changement à la prochaine connexion</span></code></div>
<p><code>-M</code> : durée maximale du mot de passe ; <code>-m</code> : durée minimale avant changement ; <code>-W</code> : avertissement avant expiration ; <code>-E</code> : date d’expiration du compte ; <code>-d 0</code> : force le changement. Un compte expiré ne peut plus se connecter, mais ses fichiers restent.</p>
<p>Le verrouillage avec <code>passwd -l</code> place un <code>!</code> devant l’empreinte dans <code>/etc/shadow</code>. Vérifiez avec <code>passwd -S ali</code> (L = locked).</p>
`}
],
key:[
'/etc/passwd = comptes ; /etc/shadow = mots de passe ; /etc/group = groupes.',
'UID 0 = root ; UID 1–999 = services ; UID 1000+ = utilisateurs humains.',
'usermod -aG ajoute un groupe secondaire sans écraser les autres.',
'su - change complètement d’environnement ; sudo délègue une commande.',
'visudo est obligatoire pour modifier sudoers en sécurité.',
'passwd -l verrouille ; chage gère l’expiration et le forçage.'
],
cmds:[
{c:'useradd -m -s /bin/bash ali',d:'Crée un utilisateur avec home et shell.'},
{c:'passwd ali',d:'Définit le mot de passe.'},
{c:'usermod -aG wheel ali',d:'Ajoute au groupe wheel sans écraser.'},
{c:'userdel -r ali',d:'Supprime le compte et son home.'},
{c:'id ali',d:'Affiche UID, GID et groupes.'},
{c:'groupadd devs',d:'Crée un groupe.'},
{c:'gpasswd -a ali devs',d:'Ajoute un membre au groupe.'},
{c:'visudo',d:'Édite sudoers avec vérification.'},
{c:'sudo -l',d:'Liste les droits sudo.'},
{c:'chage -l ali',d:'Affiche la politique d’expiration.'}
],
traps:[
'<code>usermod -G</code> écrase les groupes secondaires ; utilisez <code>-aG</code>.',
'Modifier <code>/etc/sudoers</code> avec un éditeur classique peut casser sudo : utilisez <code>visudo</code>.',
'<code>userdel</code> sans <code>-r</code> laisse le home et les fichiers.',
'Un compte avec shell <code>/sbin/nologin</code> ne peut pas ouvrir de session interactive.'
]
},
{
id:'ch3', num:'03', title:'Permissions et umask', sub:'Lire, calculer et sécuriser les droits sur fichiers et dossiers.', source:'Ses 02 · Lab 03', color:'#e07b3c', minutes:45, icon:'🔐',
sections:[
{id:'ch3-s1', title:'Lire les permissions', html:`
<p><code>ls -l</code> affiche 10 caractères : type + droits du propriétaire (u), du groupe (g), des autres (o).</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>-rwxr-x---
<span class="cmt">-  rwx  r-x  ---</span>
<span class="cmt">type u    g    o</span></code></div>
<p>Pour un fichier : <strong>r</strong> = lire, <strong>w</strong> = modifier, <strong>x</strong> = exécuter. Pour un dossier : <strong>r</strong> = lister, <strong>w</strong> = créer/supprimer des entrées, <strong>x</strong> = traverser (entrer). Sans <code>x</code>, on ne peut pas accéder au contenu même si on a <code>r</code>.</p>
<p>Valeurs : r=4, w=2, x=1. <code>rwx</code>=7, <code>rw-</code>=6, <code>r-x</code>=5, <code>r--</code>=4. Les trois chiffres donnent le mode octal : 755 = rwxr-xr-x.</p>
`},
{id:'ch3-s2', title:'chmod : octal et symbolique', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>chmod 755 script.sh
chmod u+x script.sh
chmod g-w fichier
chmod o=r fichier
chmod -R u+rwX dossier
chmod 2770 /srv/partage</code></div>
<p>En symbolique : <code>u</code>, <code>g</code>, <code>o</code>, <code>a</code> (tous) ; opérateurs <code>+</code>, <code>-</code>, <code>=</code> ; droits <code>r</code>, <code>w</code>, <code>x</code>, <code>X</code> (x seulement si dossier ou déjà exécutable). <code>-R</code> est récursif.</p>
<div class="table-wrap"><table><thead><tr><th>Octal</th><th>Symbolique</th><th>Usage</th></tr></thead><tbody>
<tr><td>644</td><td>rw-r--r--</td><td>Fichier de configuration lisible par tous.</td></tr>
<tr><td>600</td><td>rw-------</td><td>Fichier privé (clé SSH).</td></tr>
<tr><td>755</td><td>rwxr-xr-x</td><td>Script/exécutable accessible.</td></tr>
<tr><td>700</td><td>rwx------</td><td>Dossier privé.</td></tr>
<tr><td>775</td><td>rwxrwxr-x</td><td>Dossier partagé par un groupe.</td></tr>
<tr><td>2770</td><td>rwxrws---</td><td>Dossier d’équipe avec SGID.</td></tr>
</tbody></table></div>
`},
{id:'ch3-s3', title:'Bits spéciaux : SUID, SGID, Sticky', html:`
<p><strong>SUID (4)</strong> sur un exécutable : le programme tourne avec l’UID du propriétaire (souvent root), ex. <code>/usr/bin/passwd</code>. Le <code>x</code> du propriétaire devient <code>s</code> (ou <code>S</code> si x absent).</p>
<p><strong>SGID (2)</strong> sur un exécutable : exécution avec le GID du fichier. Sur un dossier : les nouveaux fichiers héritent du groupe du dossier, pas du groupe principal du créateur. Le <code>x</code> du groupe devient <code>s</code>.</p>
<p><strong>Sticky (1)</strong> sur un dossier : seul le propriétaire du fichier (ou root) peut le supprimer/renommer, même si le dossier est accessible en écriture. Exemple : <code>/tmp</code>. Le <code>x</code> des autres devient <code>t</code>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>chmod 4755 /usr/local/bin/outil   <span class="cmt"># SUID</span>
chmod 2770 /srv/equipe             <span class="cmt"># SGID dossier</span>
chmod 1777 /tmp                    <span class="cmt"># Sticky</span>
ls -ld /tmp                        <span class="cmt"># drwxrwxrwt</span></code></div>
<div class="callout warn"><span class="callout-ico">⚠️</span><div>SUID root est une porte d’escalade de privilèges. Auditez avec <code>find / -perm -4000 -type f</code> et limitez les binaires SUID.</div></div>
`},
{id:'ch3-s4', title:'umask et permissions par défaut', html:`
<p><code>umask</code> est un masque de bits retirés des permissions maximales : <strong>666</strong> pour un fichier (pas de x par défaut), <strong>777</strong> pour un dossier. Avec umask 022 : fichier 666 − 022 = <strong>644</strong>, dossier 777 − 022 = <strong>755</strong>.</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>umask              <span class="cmt"># affiche 0022</span>
umask 077          <span class="cmt"># nouveau : fichier 600, dossier 700</span>
umask -S           <span class="cmt"># forme symbolique</span></code></div>
<p>Le umask est propre au shell et n’est pas persistant après déconnexion, sauf s’il est ajouté dans <code>~/.bashrc</code> ou <code>/etc/profile</code>. Le umask root courant est souvent 0022 ; un umask 0077 est recommandé pour les données sensibles.</p>
<div class="callout tip"><span class="callout-ico">💡</span><div>Calcul rapide : permissions finales = permissions max <strong>ET</strong> NON(masque). Pour 666 &amp; ~022 = 644 ; pour 777 &amp; ~077 = 700.</div></div>
`},
{id:'ch3-s5', title:'Propriétaires et ACL', html:`
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>chown ali fichier
chown -R ali:devs /srv/projet
chgrp devs fichier
setfacl -m u:ali:rw fichier
getfacl fichier
setfacl -x u:ali fichier</code></div>
<p><code>chown utilisateur:groupe</code> change propriétaire et groupe. Seul root peut changer le propriétaire ; le propriétaire peut changer le groupe vers un groupe auquel il appartient. Les ACL permettent d’ajouter des droits fins à un utilisateur ou groupe sans modifier les permissions de base. La <strong>mask</strong> ACL limite les droits effectifs des entrées nommées.</p>
<p>Pour un dossier collaboratif : <code>chmod 2770 /srv/equipe</code> (SGID) + <code>chgrp equipe /srv/equipe</code> + éventuellement ACL par défaut (<code>setfacl -d -m g:equipe:rwx</code>).</p>
`},
{id:'ch3-s6', title:'Dépannage des accès', html:`
<p>Quand un utilisateur ne peut pas accéder : vérifiez dans l’ordre le chemin complet (droit <code>x</code> sur chaque dossier parent), le propriétaire/groupe, les permissions, les ACL, puis SELinux (<code>ls -Z</code>, <code>getenforce</code>).</p>
<div class="cmd"><button class="copy-btn" data-copy>Copier</button><code>namei -l /srv/equipe/rapport.txt
ls -l fichier
getfacl fichier
id ali
getenforce</code></div>
<p><code>namei -l</code> affiche les droits de chaque composant du chemin : très utile quand un dossier parent bloque tout. Un fichier lisible sans <code>x</code> sur son dossier parent reste inaccessible.</p>
<div class="callout exam"><span class="callout-ico">🎯</span><div>Question type : « umask 027, quelles permissions pour un nouveau fichier ? » → 666 &amp; ~027 = <strong>640</strong> ; pour un dossier : 777 &amp; ~027 = <strong>750</strong>.</div></div>
`}
],
key:[
'Lecture : type + u/g/o ; r=4, w=2, x=1.',
'Fichier : 666 max ; dossier : 777 max ; umask retire des bits.',
'unask 022 → 644 fichier / 755 dossier ; umask 077 → 600 / 700.',
'SUID (4) = UID du propriétaire ; SGID (2) = GID ou héritage de groupe ; Sticky (1) = suppression limitée.',
'chown change propriétaire:groupe ; setfacl/getfacl gèrent les ACL.',
'Sur un dossier, x est indispensable pour traverser, même avec r.'
],
cmds:[
{c:'ls -ld dossier',d:'Affiche les droits du dossier lui-même.'},
{c:'chmod 750 fichier',d:'Fixe les permissions en octal.'},
{c:'chmod u+x script',d:'Ajoute l’exécution au propriétaire.'},
{c:'chown ali:devs fichier',d:'Change propriétaire et groupe.'},
{c:'chmod 2770 /srv/equipe',d:'Dossier collaboratif avec SGID.'},
{c:'chmod 1777 /tmp',d:'Dossier public avec Sticky.'},
{c:'umask 077',d:'Masque restrictif pour le shell courant.'},
{c:'getfacl fichier',d:'Affiche les ACL.'},
{c:'setfacl -m u:ali:rw fichier',d:'Ajoute une ACL utilisateur.'},
{c:'namei -l /chemin/fichier',d:'Vérifie les droits de chaque composant.'}
],
traps:[
'<code>chmod 777</code> n’est presque jamais la bonne réponse : cherchez le groupe/ACL adapté.',
'Le umask ne s’applique qu’aux nouveaux fichiers ; il ne modifie pas l’existant.',
'SUID sur un script est souvent ignoré par le noyau ; préférez un binaire contrôlé.',
'<code>chown -R</code> peut casser les permissions de fichiers système : ciblez précisément.'
]
}
];
