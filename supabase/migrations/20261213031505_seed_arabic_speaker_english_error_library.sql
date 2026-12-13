insert into public.academy_error_library
(level,skill,incorrect_text,corrected_text,explanation,contrast_note,active)
select v.level,v.skill,v.incorrect_text,v.corrected_text,v.explanation,v.contrast_note,true
from (values
('A2','grammar','I am agree.','I agree.','Agree is a verb, so it does not take the verb be before it.','لا نستخدم am قبل agree؛ لأن agree فعل بمعنى يوافق.'),
('A2','grammar','He go to school every day.','He goes to school every day.','In the present simple, add -s or -es with he, she, and it.','مع he / she / it نضيف s أو es في المضارع البسيط.'),
('A2','grammar','I have 17 years old.','I am 17 years old.','Use be + age in English, not have + age.','العمر في الإنجليزية يأتي مع am/is/are وليس have.'),
('A2','grammar','She is study now.','She is studying now.','Present continuous uses am/is/are + verb-ing.','بعد is في المضارع المستمر نستخدم الفعل مع ing.'),
('B1','grammar','Discuss about the problem.','Discuss the problem.','Discuss is normally transitive and takes its object directly.','الفعل discuss لا يحتاج about قبله: discuss something.'),
('A2','vocabulary','It depends of the weather.','It depends on the weather.','The standard collocation is depend on.','احفظ التعبير depend on وليس depend of.'),
('A2','grammar','People is friendly.','People are friendly.','People is a plural noun in ordinary use, so use are.','كلمة people تعامل غالبًا كجمع، لذلك نستخدم are.'),
('B1','grammar','The information are useful.','The information is useful.','Information is an uncountable noun and takes a singular verb.','information اسم غير معدود ويأخذ فعلًا مفردًا.'),
('A2','grammar','She is one of my friend.','She is one of my friends.','One of is followed by a plural noun.','بعد one of نستخدم اسمًا جمعًا: one of my friends.'),
('A2','grammar','This is more better.','This is better.','Better is already the comparative form of good.','better صيغة مقارنة بالفعل؛ لا نضيف more معها.'),
('B1','grammar','I have lived here since two years.','I have lived here for two years.','Use for with a duration and since with a starting point.','for + مدة زمنية، و since + نقطة بداية.'),
('B1','grammar','Despite of the rain, we went out.','Despite the rain, we went out.','Despite is followed directly by a noun phrase; in spite of includes of.','نقول despite the rain أو in spite of the rain.'),
('A2','vocabulary','Please open the light.','Please turn on the light.','Turn on is the usual phrasal verb for switching a light on.','نستخدم turn on للنور بدل الترجمة الحرفية open.'),
('B1','grammar','I look forward to meet you.','I look forward to meeting you.','Here, to is a preposition, so it is followed by a gerund.','بعد look forward to نستخدم verb-ing لأن to هنا حرف جر.'),
('B1','grammar','He explained me the lesson.','He explained the lesson to me.','Explain takes the thing explained before the person introduced with to.','نقول explain something to someone.'),
('A2','grammar','I am boring.','I am bored.','Bored describes how a person feels; boring describes what causes boredom.','bored للشخص الذي يشعر بالملل، و boring للشيء الممل.'),
('A2','vocabulary','I made a party yesterday.','I had a party yesterday.','Have a party is a common natural collocation.','التعبير الشائع هو have a party.'),
('B1','grammar','She is married with a doctor.','She is married to a doctor.','The usual adjective pattern is married to someone.','نستخدم married to وليس married with.')
) as v(level,skill,incorrect_text,corrected_text,explanation,contrast_note)
where not exists (
  select 1 from public.academy_error_library e
  where e.incorrect_text=v.incorrect_text and e.corrected_text=v.corrected_text
);

