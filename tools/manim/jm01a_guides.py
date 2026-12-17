"""JM01 (A) • Directed Numbers. Run with Manim CE at 720p24, Cairo."""
from manim import *

INK, MUTED, GRID, PAPER = "#142D49", "#48627D", "#C9D9E7", "#F7FAFD"
BLUE, RED, GREEN, GOLD = "#1167C0", "#BA3C32", "#007568", "#9E5606"


def pt(x, y):
    return x * RIGHT + y * UP


def label(s, x, y, size=30, color=INK, bold=False, width=12.6):
    t = Text(str(s), font="Arial", weight=BOLD if bold else NORMAL,
             color=color, font_size=size, disable_ligatures=True)
    if t.width > width:
        t.scale_to_fit_width(width)
    return t.move_to(pt(x, y))


def line(x, y, u, v, c=GRID, w=3):
    return Line(pt(x, y), pt(u, v), color=c, stroke_width=w)


def axis(lo, hi, step=1, y=0, width=11.4, ticks=None):
    x = lambda n: width * ((n-lo)/(hi-lo) - .5)
    g = VGroup(line(x(lo)-.4, y, x(hi)+.4, y, INK, 4))
    for n in range(lo, hi+1, step):
        g.add(line(x(n), y-.12, x(n), y+.12, INK))
        if ticks is None or n in ticks:
            g.add(label(str(n).replace("-", "−"), x(n), y-.43, 23, INK))
    return g, x


class Lesson(Scene):
    def start(self, q, title):
        self.camera.background_color = PAPER
        self.stops = []
        self.add(label("JM01 (A)    /    Q"+str(q), -5.25, 3.43, 21, BLUE, True),
                 line(-6.2, 3.04, 6.2, 3.04), label(title, 0, 2.44, 36, INK, True))
        self.note = None

    def say(self, s, c=GREEN):
        t = label(s, 0, -3.05, 32, c, True)
        self.play(*([FadeOut(self.note)] if self.note is not None else []),
                  FadeIn(t, shift=.13*UP), run_time=.44)
        self.note = t

    def hold(self, last=False):
        self.wait(.85)
        if not last:
            self.stops.append(round(float(self.time), 3))
        self.wait(1.1 if last else .42)


# Distances in integer units of the common denominator
class Jumps(Lesson):
    def construct(self):
        q, title, d, start, a, b, lo, hi, step, names, moves, detail, result = self.data
        self.start(q, title)
        places = [start, start+a, start+a+b]
        g, x = axis(lo, hi, step, -.36, ticks=[])
        for n in range(lo, hi+1, step):
            if n == 0 or min(abs(x(n)-x(v)) for v in places) > .78:
                g.add(label(f"{n/d:g}".replace("-", "−"), x(n), -.8, 21, MUTED))
        self.add(g, line(x(0), -.32, x(0), 1.84, GRID, 2))
        dot = Dot(pt(x(start), -.36), radius=.12, color=INK)
        self.add(dot, label(names[0], x(start), -1.32, 28, INK, True))
        self.say(detail, BLUE)
        self.hold()
        for i, delta in enumerate((a,b)):
            u, v = map(x, places[i:i+2])
            y = .32 + i*.96
            c = BLUE if delta > 0 else RED
            arrow = Arrow(pt(u,y), pt(v,y), buff=0, stroke_width=6, color=c, tip_length=.19)
            self.play(Create(line(u,-.36,u,y)), FadeIn(label(moves[i], (u+v)/2,y+.33,25,c,True)), run_time=.5)
            self.play(GrowArrow(arrow), dot.animate.move_to(pt(v,-.36)).set_color(c), run_time=1.45)
            self.play(Create(line(v,y,v,-.23)), FadeIn(label(names[i+1], v,-1.32,28,c,True)), run_time=.5)
            self.say(result[i])
            self.hold(i==1)


class Q21(Jumps):
    data = (21,"6/7  −  (−1/3)  +  1/2",42,36,14,21,0,84,21,
            ["6/7","50/42","71/42"],["+ 14/42","+ 21/42"],
            "Subtracting −1/3 moves us right by 1/3.",
            ["36/42 + 14/42 = 50/42","50/42 + 21/42 = 71/42 = 1 29/42"])


class Q27(Jumps):
    data = (27,"6.8  −  (+3.3)  +  (−9.6)",10,68,-33,-96,-80,80,20,
            ["6.8","3.5","−6.1"],["− 3.3","− 9.6"],
            "Subtract a positive number. Move left.",
            ["6.8 − 3.3 = 3.5","3.5 − 9.6 = −6.1"])


class Q33(Jumps):
    data = (33,"0.6  −  (−4/5)  +  (−1.2)",5,3,4,-6,0,8,1,
            ["0.6","1.4","0.2"],["+ 4/5","− 6/5"],
            "Subtracting −4/5 adds four fifths.",
            ["3/5 + 4/5 = 7/5","7/5 − 6/5 = 1/5 = 0.2"])


class Q35(Jumps):
    data = (35,"9.8  −  (+2 2/3)  +  (−7.5)",30,294,-80,-225,-60,300,60,
            ["9.8","214/30","−11/30"],["− 80/30","− 225/30"],
            "9.8 = 294/30      2 2/3 = 80/30      7.5 = 225/30",
            ["294/30 − 80/30 = 214/30","214/30 − 225/30 = −11/30"])


class Q2(Lesson):
    def construct(self):
        self.start(2,"How much is one gap worth?")
        for k, (values, l, r, abc, gap) in enumerate([
            ("−2 −1 0 1 2 3".split(), 2, 4, [1,3,5], "(2 − 0) ÷ 2 = 1"),
            ("−10 −6 −2 2 6 10".split(), 0, 5, [1,3,4], "(10 − (−10)) ÷ 5 = 4"),
            ("−2 −1.5 −1 −0.5 0 0.5".split(), 0, 1, [2,3,5], "(−1.5 − (−2)) ÷ 1 = 0.5"),
            ("−3/4 −1/2 −1/4 0 1/4 1/2".split(), 1, 4, [0,2,5], "(1/4 − (−1/2)) ÷ 3 = 1/4")
        ]):
            g, x = axis(0,5,ticks=[],width=10)
            g.add(label("("+ "abcd"[k] +")", -5.75,1.52,27,BLUE,True))
            for i in (l,r):
                g.add(label(values[i],x(i),-.58,31,INK,True))
            for i, letter in zip(abc,"ABC"):
                g.add(label(letter,x(i),.53,30,BLUE,True),Dot(pt(x(i),0),color=BLUE))
            self.play(FadeIn(g),run_time=.45)
            arcs = VGroup(*[ArcBetweenPoints(pt(x(i),-.98),pt(x(i+1),-.98),angle=1.65,
                                             color=GOLD,stroke_width=5) for i in range(l,r)])
            self.play(LaggedStart(*[Create(a) for a in arcs],lag_ratio=.65),run_time=1.1)
            self.say(gap, GOLD)
            missing = VGroup(*[label(v,x(i),-.58,30,BLUE if i in abc else MUTED,True)
                               for i,v in enumerate(values) if i not in (l,r)])
            self.play(LaggedStart(*[FadeIn(n,shift=.14*RIGHT) for n in missing],lag_ratio=.6),run_time=1.4)
            self.hold(k==3)
            if k<3:
                self.play(FadeOut(VGroup(g,arcs,missing,self.note)),run_time=.35)
                self.note = None


class Q8(Lesson):
    def construct(self):
        self.start(8,"Position and distance from zero")
        g,x = axis(-5,5,y=-.65)
        self.add(g)
        dots = VGroup()
        for n,s,level in [(-4.5,"−4.5",0),(-3,"−3",1),(-2.5,"−5/2",0),
                          (2.5,"+2.5",0),(3.5,"+7/2",1),(5,"+5",0)]:
            c = RED if n<0 else BLUE
            y = .15 + level*.86
            dots.add(VGroup(line(x(n),-.65,x(n),y-.29,c),Dot(pt(x(n),-.65),color=c,radius=.105),
                            label(s,x(n),y,27,c,True)))
        self.play(LaggedStart(*[FadeIn(d,shift=.25*DOWN) for d in dots],lag_ratio=.35),run_time=2.3)
        self.say("−5/2 = −2.5     and     +7/2 = +3.5")
        self.hold()
        self.play(Indicate(dots[1],color=GOLD),Indicate(dots[2],color=GOLD),run_time=1.4)
        self.say("−3 is to the left of −2.5.      −3 < −2.5")
        self.hold()
        self.play(FadeOut(g[18]), run_time=.3)
        for i in (0,1,2):
            body = dots[i]
            dest = -body.get_x()
            h = -2.16 if i==1 else -1.61
            self.play(body[1].animate.move_to(pt(dest,-.65)),
                      body[2].animate.move_to(pt(dest,h)),
                      Transform(body[0],line(dest,-.65,dest,h+.26,RED)),run_time=.95)
        self.say("Magnitude means distance from zero.")
        self.hold()
        self.say("5  >  4.5  >  3.5  >  3  >  2.5  =  2.5")
        self.hold(True)


class Q9(Lesson):
    def construct(self):
        self.start(9,"Opposite changes")
        self.add(line(0,1.93,0,-2.22),label("0",0,-2.51,21,MUTED))
        for i,(n,a,b) in enumerate([(1,"1 floor below","1 floor above"),(2,"Down 2 m","Up 2 m"),
                                    (4,"4 seats left","4 seats right"),(3,"Sell 3 apples","Buy 3 apples")]):
            y = 1.5-i*1.1
            for sign,w,c,word in [(1,1.05*n,BLUE,b),(-1,-1.05*n,RED,a)]:
                t = label(("+" if sign>0 else "−")+str(n)+"    "+word,sign*3.25,y+.08,25,c,True)
                self.play(GrowArrow(Arrow(pt(0,y-.29),pt(w,y-.29),buff=0,color=c,tip_length=.16)),
                          FadeIn(t),run_time=.75)
            if i==1:
                self.say("The same amount in opposite directions.")
                self.hold()
        self.say("Changing direction changes the sign.")
        self.hold(True)


class Q38(Lesson):
    def construct(self):
        self.start(38,"How far apart are the temperatures?")
        y = lambda n: -.58+n*.094
        self.add(line(-5.9,y(0),5.9,y(0),INK),label("0°C",-6.25,y(0),21))
        bars = []
        for i,(city,n) in enumerate(zip(["HKSAR","Melbourne","Chicago","Berlin","Zurich"],[16,21,-14,-5,-8])):
            x = -4.75+i*1.95
            c = BLUE if n>0 else RED
            rect = RoundedRectangle(corner_radius=.08,width=.95,height=abs(n)*.094,
                                    fill_color=c,fill_opacity=.9,stroke_width=0).move_to(pt(x,(y(n)+y(0))/2))
            bars.append(AnimationGroup(GrowFromEdge(rect,DOWN if n>0 else UP),
                 FadeIn(label(city,x,-2.41,22)),FadeIn(label(str(n).replace('-','−')+"°",x,y(n)+np.sign(n)*.23,24,c,True))))
        self.play(LaggedStart(*bars,lag_ratio=.28),run_time=2.2)
        self.say("Chicago is the coldest at −14°C.",RED)
        self.hold()
        for lo,hi,c in [(-14,0,RED),(0,21,BLUE)]:
            self.play(Create(line(-2.36 if hi else -.42,y(hi or lo),4.64,y(hi or lo),c,2)),
                      GrowArrow(Arrow(pt(4.64,y(lo)),pt(4.64,y(hi)),buff=0,color=c,tip_length=.15)),
                      FadeIn(label(str(hi-lo)+"°",5.25,y((lo+hi)/2),26,c,True)),run_time=1.3)
        self.say("21 − (−14) = 21 + 14 = 35°C")
        self.hold(True)



def snail(c, name, x, y, direction):
    p = lambda u,v: pt(x+u*direction,y+v)
    shell = Dot(p(-.08,.04),radius=.27,color=c)
    ridge = ParametricFunction(lambda t:p(-.08+.022*t*np.cos(t),.04+.022*t*np.sin(t)),
                               t_range=[0,9],color=WHITE,stroke_width=2)
    return VGroup(line(x-.42,y-.19,x+.42,y-.19,c,9), shell, ridge,
                  Line(p(.31,-.18),p(.4,.2),color=c),Dot(p(.4,.2),radius=.066,color=c),
                  label(name,x,y+.58,23,c,True))


class Q40(Lesson):
    def construct(self):
        self.start(40,"Two snails pass a tree")
        g,x = axis(-25,15,5,y=-.52)
        self.add(g, line(x(0),-.52,x(0),1.3,GREEN,5),
                 Dot(pt(x(0),1.35),radius=.37,color=GREEN),label("0 m",x(0),1.35,19,WHITE,True),
                 label("West", -5.64,1.54,23,MUTED), label("East",5.64,1.54,23,MUTED))
        a,b = snail(BLUE,"A",x(-15),.04,1),snail(RED,"B",x(9),-1.96,-1)
        self.add(a,b)
        self.say("A starts at −15 m.      B starts at +9 m.",INK)
        self.hold()
        self.say("Each hour, A moves 5 m east and B moves 6 m west.")
        clock = label("0 h",-1.4,1.47,30,INK,True)
        self.add(clock)
        for t in range(1,6):
            self.play(a.animate.shift(RIGHT*(x(5)-x(0))), b.animate.shift(LEFT*(x(6)-x(0))),
                      Transform(clock,label(str(t)+" h",-1.4,1.47,30,INK,True)),run_time=1.05)
        self.say("A = −15 + 25 = 10 m       B = 9 − 30 = −21 m")
        self.hold()
        self.play(b[-1].animate.shift(LEFT*.63),Create(line(x(-21),-1.65,x(-21),.95,RED)),Create(line(x(10),.28,x(10),.95,BLUE)),
                  GrowFromCenter(DoubleArrow(pt(x(-21),.95),pt(x(10),.95),buff=0,tip_length=.16,color=GOLD)),
                  FadeOut(clock),run_time=1.2)
        self.play(FadeIn(label("31 m",-1.4,1.47,30,GOLD,True)))
        self.say("Distance = 10 − (−21) = 31 m")
        self.hold(True)


class Q41(Lesson):
    def construct(self):
        self.start(41,"Total vertical distance")
        h = dict(S=0,A=80,B=-40,C=-70,D=20,E=100)
        y = lambda n: -.53+n*.019
        self.add(line(-6.3,y(0),6.3,y(0),BLUE),label("Sea level",-5.65,y(0)+.3,19,BLUE))
        for k,route in enumerate(["SABCDES","SADEBCS"]):
            x = -4.75
            dot = Dot(pt(x,y(0)),color=INK,radius=.11)
            g = VGroup(dot,label("Route "+"AB"[k],-5.48,1.62,25,INK,True))
            self.add(g)
            terms = []
            for i,(f,to) in enumerate(zip(route,route[1:])):
                u,v = y(h[f]),y(h[to])
                c = BLUE if v>u else RED
                dx = x+1.6
                terms.append(str(abs(h[f]-h[to])))
                link = DashedLine(pt(x,u),pt(dx,u),color=MUTED,dash_length=.07)
                edge = Arrow(pt(dx,u),pt(dx,v),buff=0,color=c,tip_length=.15,stroke_width=5)
                length = label(terms[-1],dx+.42,(u+v)/2,23,c,True)
                dest = label((to+"  "+str(h[to]).replace("-","−")) if to!="S" else "Sea  0",dx,1.84,19,INK,True)
                self.play(Create(link),dot.animate.move_to(pt(dx,u)),run_time=.33)
                self.play(GrowArrow(edge),dot.animate.move_to(pt(dx,v)),FadeIn(length),FadeIn(dest),run_time=.76)
                g.add(link,edge,length,dest)
                x = dx
                if i==1 and not k:
                    self.say("A to B crosses sea level.    80 + 40 = 120 m")
                    self.hold()
            self.say(" + ".join(terms)+" = "+str(sum(map(int,terms)))+" m")
            self.hold()
            self.play(*[FadeOut(o) for o in g],run_time=.45)
            self.remove(g,*g)
        self.play(FadeIn(label("Route A     500 m",0,1.29,38,BLUE,True)),
                  FadeIn(label("Route B     460 m",0,.29,38,RED,True)))
        self.say("Route B is 40 m shorter.")
        self.hold(True)


