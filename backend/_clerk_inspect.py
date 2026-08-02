import clerk

print('clerk version', getattr(clerk, '__version__', 'nover'))
print('Clerk class has verify_session:', hasattr(clerk.Clerk, 'verify_session'))
print('Clerk class members:', [name for name in dir(clerk.Clerk) if 'session' in name.lower()][:40])
