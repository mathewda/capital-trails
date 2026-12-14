const states = `OK Oklahoma|Oklahoma City
TX Texas|Austin
AR Arkansas|Little Rock
LA Louisiana|Baton Rouge
AL Alabama|Montgomery
MS Mississippi|Jackson
GA Georgia|Atlanta
FL Florida|Tallahassee
NC North Carolina|Raleigh
SC South Carolina|Columbia
KY Kentucky|Frankfort
TN Tennessee|Nashville
VA Virginia|Richmond
WV West Virginia|Charleston
DE Delaware|Dover
MD Maryland|Annapolis
AK Alaska|Juneau
AZ Arizona|Phoenix
CA California|Sacramento
CO Colorado|Denver
CT Connecticut|Hartford
HI Hawaii|Honolulu
ID Idaho|Boise
IL Illinois|Springfield
IN Indiana|Indianapolis
IA Iowa|Des Moines
KS Kansas|Topeka
ME Maine|Augusta
MA Massachusetts|Boston
MI Michigan|Lansing
MN Minnesota|Saint Paul
MO Missouri|Jefferson City
MT Montana|Helena
NE Nebraska|Lincoln
NV Nevada|Carson City
NH New Hampshire|Concord
NJ New Jersey|Trenton
NM New Mexico|Santa Fe
NY New York|Albany
ND North Dakota|Bismarck
OH Ohio|Columbus
OR Oregon|Salem
PA Pennsylvania|Harrisburg
RI Rhode Island|Providence
SD South Dakota|Pierre
UT Utah|Salt Lake City
VT Vermont|Montpelier
WA Washington|Olympia
WI Wisconsin|Madison
WY Wyoming|Cheyenne`.split('\n').map(line=>[line.slice(0,2),...line.slice(3).split('|')])
