import unittest
from catalogo import candidate, is_repeat, spatial
from comercio import address, compare, in_city, review, tokens
from geo import HW, HD


def point(uid='a', name='Meu Bhar Orla', address='Av. Getúlio Vargas, 58', x=0):
    return dict(id=uid,nome=name,ramo='bar',x=x,z=0,endereco=address,
                cidade='Lagoa Santa',situacao='')


class Comercio(unittest.TestCase):
    def test_numero(self):
        self.assertEqual(address('Av. Acdo. Nilo Figueredo, 2.350 - loja 3'),('NILO FIGUEIREDO',2350))
        self.assertEqual(address('R. Conde Dolabella Portela, 01494'),('DOLABELA PORTELA',1494))
        self.assertEqual(address('Avenida Getúlio Vargas, sala 10'),('',0))
        self.assertEqual(address('Avenida Getúlio Vargas, CEP 33400-000'),('',0))

    def test_outra_loja_no_mesmo_imovel(self):
        p = point()
        r = (4.,3.,tokens('Bar das Águas'),'GETULIO VARGAS',58)
        by_addr = {('GETULIO VARGAS',58):[r]}
        self.assertEqual(review(p,by_addr,{})[0],'só número')
        self.assertEqual(review(point(x=150),by_addr,{})[0],'endereço divergente')
        p['cidade'] = 'Confins'
        self.assertEqual(review(p,by_addr,{})[0],'outra cidade')

    def test_nao_descarta_filiais(self):
        a,b,c = point(),point('b',x=1100),point('c',address='Av. Getúlio Vargas, 6300',x=2100)
        r = (4.,3.,tokens(a['nome']),'GETULIO VARGAS',58)
        compare([a,b,c],{('GETULIO VARGAS',58):[r]},{'BHAR':[r]})
        self.assertEqual(a['cruzamento'],'nome e número')
        self.assertEqual(a['desvio_m'],5.)
        self.assertEqual(a['conferir_duplicata'],['b'])
        self.assertNotIn('conferir_duplicata',c)
        self.assertEqual(c['cruzamento'],'a verificar')

    def test_limite(self):
        self.assertTrue(in_city(-HW,-HD))
        self.assertFalse(in_city(0,HD))
        self.assertFalse(in_city(HW,0))
        self.assertTrue(in_city(spatial(-HW,HW,25),spatial(HD-.01,HD,25)))

    def test_precisao_e_endereco_comercial(self):
        p=dict(point('fa144d1a-0000',x=14),fonte='meta',confianca=.75,categoria='bar',
               cruzamento='só número',desvio_m=14)
        rough=candidate(p)
        self.assertEqual((rough['id'],rough['x'],rough['nivel']),('fa144d1a',25,'aproximado'))
        self.assertEqual(rough['endereco'],'Av. Getúlio Vargas')
        p['cruzamento']='nome próximo'
        self.assertEqual(candidate(p)['x'],15)
        self.assertNotIn('58',candidate(p)['endereco'])
        p['cruzamento']='nome e número'
        self.assertEqual(candidate(p)['endereco'],'Av. Getúlio Vargas, 58')
        self.assertEqual(candidate(p)['nivel'],'cruzado')
        p['cruzamento']='endereço divergente'
        self.assertIsNone(candidate(p))

    def test_nome_e_contato(self):
        p=dict(point(),fonte='meta',confianca=.95,categoria='bar',cruzamento='a verificar')
        for name in ['Bar', 'Bar (31) 99999-9999', '@bar', 'Studio Apto 302', 'lojinha www.example.org']:
            self.assertIsNone(candidate(dict(p,nome=name)))
        self.assertNotIn('endereco',candidate(dict(p,endereco='Residência, 301')))
        self.assertIsNone(candidate(dict(p,ramo='pessoal')))
        self.assertIsNone(candidate(dict(p,cruzamento='fechado')))

    def test_fusao_mesma_filial(self):
        a=point()
        self.assertTrue(is_repeat(a,point('b',x=18)))
        self.assertFalse(is_repeat(a,point('c',address='Av. Getúlio Vargas, 68',x=15)))
        self.assertFalse(is_repeat(a,point('d',x=120)))


if __name__=='__main__':
    unittest.main()
