with open('/root/.pm2/logs/wapi-backend-out.log') as f:
    lines = f.readlines()

for i, l in enumerate(lines[-300:]):
    if 'Received POST:' in l or 'ENTRY ID:' in l or 'Incoming webhook' in l:
        print(f'{i+1}: {l}', end='')
