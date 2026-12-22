import os
for root, dirs, files in os.walk('/var/www/wapi-frontend/src'):
    for file in files:
        if file.endswith(('.js', '.jsx', '.ts', '.tsx')):
            p = os.path.join(root, file)
            with open(p, 'r', errors='ignore') as fl:
                c = fl.read()
                if 'instagram.com/oauth' in c or 'instagram_business_manage_messages' in c:
                    print('Match in:', p)
                    for l in c.split('\n'):
                        if 'scope=' in l or 'oauth' in l:
                            print('   ', l.strip())
