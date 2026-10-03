"""Download Athang's Drive portfolio into public/ (files are link-public)."""
import os, urllib.request, concurrent.futures as cf
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public')
FILES = {
 'unsorted': """1XkTa8TKhi14wK_gepbTlVxC3CXj4g6bs ccc11340.png|1kkI2CGcggzhkTaPVkGQa8rrlS8zaqQK6 a14a5205.png|10yPmfIPSmSFUdcPDcYiPFg-bm0e-ZHZ9 c64298be.jpg|1CUjDQBUfhfbW6WMppGQxZvoTBocf4sbA e5a1a95b.jpg|1h041ThhlCCLIfl-auoV8pooUF8ZfV3jJ 9e175e74.png|1tzlc99WE_ANDb1whtv4eW5OS2gZOOw3p f63e9526.jpg|1SXUsrXeU6u0wkb5j_4Ux2JBP6-_BvJ95 9367e1cf.png|1YGEuI_FbN3Kqme5CdQbBZ_dyuF60zyZI 3ce05403.png|1Dx81ECI8pyhjcpzG7m6D8GA6jM_eXUB6 d8cc9625.png|19n195svi9kL_fDqE5a2uN2TwlK13CLnn 308a5f48.png|1gWuLcX4kqZKwFkhysf735CEFTHzzpkCK eae48c38.jpg|1-nx5GqITMj5Nq5tm7vmp0hBOZyrEAxzs 61bcc681.jpg|1gjmGaKXNgyxRbYRxcG8y0yoHkND6q3la 263c0153.jpg|1U4tSf3D6mb4hRXbO6NwiTbSsi7BCSQv- d1e54e5d.jpg|1DeZjF4mhx9DspQ2a4WfZM9dd9AKE4YN2 1a80f8dd.jpg|1wZafIiWYR6c2aBm4UX73cK0jGWy0qZeT 9c8fc4ab.jpg|18xAtG186CEfqBqAIkqKhjZ2r1fN1EC3q 2a157437.jpg|1U3a05hsbFh_bYgzK4ATBSMTW3KSnKBnD 5d598fcc.jpg|1Gzd8DRF7rT6HM5PJ3--bCcQAto-hSet7 46844213.jpg|14C2BaqoL5tnYj7B2jkyXL5nArJDGIOJ8 4b370590.png|100UAyAkF5PIUISrNDMGK1-izznD9I-RJ 4a97d5c6.png|1XKGECzOEuN7CaG9lcUaThUIoobIpR6sn ba7a5d96.jpg|1FHoYw6fM_csEG11DasgCKzCLJ6MjCJMI c19084e2.jpg|1zsfsrJXfEojfIZY1YNknXQLv2W5MFvF8 ab619bbe.png|1syM-f7GmnmvswzDEHnC8_3Q4dHQvbf2p d22855ea.jpg|1gyIRGNzq_E7JQpEH5jvbPlYwOAitZDyc 2675c226.jpg|1c0_trAwFbQc-InNJh0pCMD8camy3BJ1r cf8a38d3.png|1VWSnoxGl096d7FT2SRvsrQT3Dx-FHkp6 4c42d098.jpg|1qJCybKWnA_QJC2vIh2TbnuzOBB-Ny0jR 36360fa3.jpg|128woEa2HwX7OU8fxXNEHIIK_u4UK8qYU 59e64967.png|12KsaiVZhRVcxCQoJNWBrSIu5JlLcYCKJ 38cd61a2.jpg|1MOcqMXZ6ujYfMCk2IHYm9FVaIaz11UlO 21ea2e69.jpg|1P3P3PGMqxdK7PFDDRYptoLZYUTe3_up6 0a9e8dae.jpg|1B0gpFxbmhBeOnJdgrHa7nc28vX2qpzcL 861ae79f.png|1KMB8tn0817OxdBtxZSBQorAKtCxdbMqb 7d9789c1.jpg|1FcJPMqmA-tP90eDGbbcoycAPDj4Rctnk 2f61b850.jpg|1A2F-Adlzx20LahAOBBe8sxbZSIDtTOSP 80bc2726.jpg|1ENQmQsg8aqeyaL2maeeNJOY98TmBtqHn 7ef18eb9.jpg|1PAK3cQqcYsXBNyv-RH_dKU2ypO0xbHKD 1ecd78dd.png|1rFLAj3-3ldZZC9HXUrqBeEt2tjeUywVz 0f73a474.jpg|1EJzK0U9NF5cu0fuqzX6BtUzJ760-QCiz d4470073.jpg|1m2NKMz3GrUOG6ioNFMxnqXKXhmchw2lS 5c6cfa99.jpg|1iHdcwJMc7r909JaK2jemKqwpvXD0CXv4 38f4dfec.jpg|1shWN1imtr_zA3eiHehBWUNlYajlJ_oAt efa1d4d1.jpg|12se7wAO9-Ila64U2a4lnRRTHRFMBhzVw 2e957995.jpg|1n3pHjmmElE0jH5QUoImfG_8vBFKKKOwZ 24840390.jpg|1xTw7Y3-jSI1Jiq4X0uZ6vuWxyhtu2SSC de744c87.png|1P8SZSaj1lpD1m-ZG9LidiQZOVbGRubdM 97093350.jpg|1bKAQez0BO6hX0iEDoZLyhqS6pEbalrqK d51bdf5d.jpg|143Y5JmPxGomAy1ht8kO7bS8C3fbOx1Kd d6a7c508.jpg|1yzQhuyKpLiqy0PZ7Sdryisktd6ur96Ox e954e14a.png|1qqlQ7TGAo8qPT7NbUxVXuZrydincF786 eeb7fcdc.jpg|1n7n4FPDT7-c2sNEDIqZdghRYqWnZyKKU 7fb3780d.png|1FtPTTAglS8w-Kt6qQgE9L2PoyW1fK9UP 93e07efb.png|17KWG2QHoeq6ptomzwHVmsi7yjLjMpN-t 111c8ed2.png|1szZ3dPdm9BN7mM7LlwgSb_l7pek-_ppQ f145c771.png""",
 'np': """1B_y8D0G3XhO75ap2tS1S3D8T3RNTmPM- LAY2.png|1TmNxWuNUJtBWUh-ODcSPXFHR3WXv964r LAY6.png|1aYGT2BsvHdFt562q93pzuw9kDtN5hnH_ LAY7.png|1SvvcamdYqmT5zJCEhdA25ifMpM41zgnP LAY8.png|15r02ss-HuqwS1CBDEUmZ1Qs4Vrw215Bq LAY3.png|1I-iyBFbd_mXGf11tkw1R6_oUI62lfRGz LAY1.png|1KI6h7IJL7zzCezE4A1qCMEJe8oZjiSmR MIXDAY1.jpg|1C0y4j8OplhMKOvJORM4KnYnIVe1DAf_d FLOATING.jpg|1DO9JKH7jX5lH7vMqC6E8CC4dS5nieG5G ORLAlast.jpg|1bg16IrWN1B6--ixee7ENyFHi8GP33RfV ORLA10.jpg|1041BGG5m0NP2HUm9S6AFqVGj_U2mTftf ORLA8.jpg""",
 'vaani': """1dNkhgAHoT4xvJW4C2nXzLewbroHL1jzb Potlidesigngreen.jpg|1LssoHg1tns4IEA9CAIhktSG9iTJj2TkC GuloriPotliDesign26.jpg|1LxYhsErriWCcsWXZuXUCCyyhJ1Yu-ZoW TSOMOCKUP1.jpg|1jYzSWUF5Ou8SbYjROGY_RVWMYkkVAEBG TSOMOCKUP2.jpg|12PKtaT0YUYl-uWW72yEI3An3A_uGuSP8 FRONTTSO.png|1GjOFYT9FuDSQvN4PYz_odeBJ80fgG5j- GuloriHoneyVanilla.png|1hH7LqRNERC7mITB-P18QFtc1YLIZYOv6 Screenshot-2026-03-19.png""",
 'logos': """1QoC2n6EiPltlJn_5MFAYZOB1QYzGig3M np-logo-whatsapp.jpg|1un1DXUnlCqIKB1MBpK2eJahpnA0qLL9a blytz.jpg|1lBVj3NBZVNy34_MUxLzSjnjIjNJ4pB1R vaani.png|1xq4lfHCw0Z-hzeOgDEJIIfcU7bVu9cXj fanverse.png""",
}
jobs = []
for folder, blob in FILES.items():
    d = os.path.join(ROOT, 'raw' if folder == 'unsorted' else 'projects', folder)
    os.makedirs(d, exist_ok=True)
    for entry in blob.split('|'):
        fid, name = entry.split(' ', 1)
        jobs.append((fid, os.path.join(d, name)))
def get(j):
    fid, path = j
    if os.path.exists(path): return 'skip'
    url = f'https://drive.usercontent.google.com/download?id={fid}&export=download'
    urllib.request.urlretrieve(url, path)
    return 'ok'
with cf.ThreadPoolExecutor(8) as ex:
    res = list(ex.map(get, jobs))
print(len(jobs), 'files;', res.count('ok'), 'downloaded')
